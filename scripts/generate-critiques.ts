import fs from "fs";
import path from "path";

const OLLAMA_URL = "http://192.168.0.7:11434/api/chat";
const MODEL = "llava:13b";
const PHOTOS_DIR = path.join(process.cwd(), "public", "photos");
const CRITIQUES_PATH = path.join(process.cwd(), "data", "critiques.json");
const EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

const PROMPT = `당신은 전문 사진 비평가입니다. 이 사진을 다음 관점에서 한국어로 간결하게 비평해주세요:

1. 구도와 프레이밍
2. 노출과 톤
3. 색감과 분위기
4. 피사체와 스토리텔링

전체 2-3문단으로 작성하고, 장점과 개선점을 균형 있게 다뤄주세요.`;

interface CritiqueEntry {
  critique: string;
  model: string;
  generatedAt: string;
}

type CritiquesData = Record<string, CritiqueEntry>;

function loadCritiques(): CritiquesData {
  if (fs.existsSync(CRITIQUES_PATH)) {
    return JSON.parse(fs.readFileSync(CRITIQUES_PATH, "utf-8"));
  }
  return {};
}

function saveCritiques(data: CritiquesData): void {
  fs.writeFileSync(CRITIQUES_PATH, JSON.stringify(data, null, 2), "utf-8");
}

function getImageFiles(): string[] {
  if (!fs.existsSync(PHOTOS_DIR)) return [];
  return fs
    .readdirSync(PHOTOS_DIR)
    .filter((f) => EXTENSIONS.has(path.extname(f).toLowerCase()))
    .sort();
}

async function generateCritique(imagePath: string): Promise<string> {
  const buffer = fs.readFileSync(imagePath);
  const base64 = buffer.toString("base64");

  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: "user",
          content: PROMPT,
          images: [base64],
        },
      ],
      stream: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  return data.message?.content?.trim() ?? "";
}

async function main() {
  const force = process.argv.includes("--force");

  console.log("=== Ollama 사진 크리틱 생성기 ===");
  console.log(`모델: ${MODEL}`);
  console.log(`서버: ${OLLAMA_URL}`);
  console.log(`강제 재생성: ${force ? "예" : "아니오"}\n`);

  const files = getImageFiles();
  if (files.length === 0) {
    console.log("사진을 찾을 수 없습니다. public/photos/ 디렉토리를 확인하세요.");
    return;
  }

  const critiques = loadCritiques();
  const toProcess = files.filter((f) => {
    const id = path.parse(f).name;
    return force || !critiques[id];
  });

  if (toProcess.length === 0) {
    console.log("모든 사진에 이미 크리틱이 있습니다. --force 옵션으로 재생성할 수 있습니다.");
    return;
  }

  console.log(`총 ${files.length}장 중 ${toProcess.length}장 처리 예정\n`);

  for (let i = 0; i < toProcess.length; i++) {
    const file = toProcess[i];
    const id = path.parse(file).name;
    const imagePath = path.join(PHOTOS_DIR, file);

    console.log(`[${i + 1}/${toProcess.length}] ${file} 분석 중...`);

    try {
      const critique = await generateCritique(imagePath);
      critiques[id] = {
        critique,
        model: MODEL,
        generatedAt: new Date().toISOString(),
      };
      saveCritiques(critiques);
      console.log(`  ✓ 완료 (${critique.length}자)\n`);
    } catch (error) {
      console.error(`  ✗ 실패: ${error instanceof Error ? error.message : error}\n`);
    }
  }

  console.log("=== 완료 ===");
  console.log(`결과 저장: ${CRITIQUES_PATH}`);
  console.log(`\n커밋하려면: git add data/critiques.json && git commit -m "Add AI critiques"`);
}

main().catch(console.error);
