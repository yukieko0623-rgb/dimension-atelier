# 차원 공방 · Dimension Atelier

[온라인으로 열기](https://dimension-atelier.pages.dev) · [v5.1.0 다운로드](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.1.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT, Nano Banana, Midjourney V9용 이미지 프롬프트를 기기에서 직접 작성합니다. 인터페이스는 5개 언어를 지원하며 계정이나 API 키가 필요 없습니다.

## v5.1.0 주요 변경 사항

- 자유 연출 194종과 정교한 레이아웃 8종을 합한 202종 모두에 표지가 있습니다. ChatGPT와 Nano Banana에서 쓸 수 있는 다크 어안 실사 애니 합성, 아침 역광과 옅은 안개의 투명한 일러스트, 물빛 반무테 1인칭 일러스트 3종을 추가했습니다.
- 소녀의 1인칭 시점에서 오른쪽으로 들어오는 손은 오른손, 왼쪽은 왼손이며 엄지는 안쪽을 향합니다. 실사 여행 스냅 SD 캐릭터 합성풍은 눈을 감거나 웃을 때도 속눈썹 곡선을 완만하게 유지합니다.
- 자유 연출에 광각·어안·1인칭 구도 4종, 도시와 일상 배경 7종, 카메라와 상호작용하는 자세 6종, 나른하게 눈을 반쯤 감은 표정 1종 등 총 18개 항목을 추가했습니다.
- 별표로 저장한 화풍만 무작위로 뽑거나 즐겨찾기 코드로 공유할 수 있습니다. 프롬프트를 복사한 최근 화풍 8개도 기기에 저장됩니다.

## 사용 방법

- 오프라인에서 모든 이미지를 보려면 Atelier_Full.html을 엽니다. Lite에서는 Atelier_Lite.html 옆에 Atelier_Covers_Pack.zip을 풀어 이미지가 ./covers/ 안에 들어가도록 한 뒤 새로 고칩니다.
- Chrome 또는 Edge의 확장 프로그램 관리 화면에서 개발자 모드를 켜고 Dimension-Atelier-Extension.zip을 푼 폴더를 로드합니다. 직접 호스팅하려면 Dimension-Atelier-i18n-web.zip을 정적 서버에 풉니다.
- 버전을 전환하기 전에 JSON 백업을 내보내세요. 백업 메뉴에서 누락된 기본 항목만 복원할 수 있으며 편집 내용과 직접 만든 항목은 유지됩니다.

## 빌드 및 검증 (Node.js 22.14 이상)

```sh
npm install
npx playwright install chromium
npm run verify
npm run build:release
npm run verify:release
```

코드, 프롬프트 데이터, 캐릭터 및 공식 이미지에는 각각 다른 이용 조건이 적용됩니다. 공식 이미지의 모든 권리는 제작자에게 있습니다.

[AGPL-3.0](./LICENSE) · [CC BY-NC-SA 4.0](./LICENSE-DATA.md) · [OC © StarryYuki](./OC_RIGHTS.md)
