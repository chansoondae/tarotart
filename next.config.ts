import type { NextConfig } from "next";

// 서버 없이 out/ 폴더만 올리면 되는 정적 사이트로 빌드한다.
const config: NextConfig = { output: "export" };
export default config;
