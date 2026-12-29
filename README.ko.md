# 차원 공방 · Dimension Atelier

[온라인으로 열기](https://dimension-atelier.pages.dev) · [v5.3.0 다운로드](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.3.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT, Nano Banana, Midjourney V9용 이미지 프롬프트를 기기에서 직접 작성합니다. 인터페이스는 5개 언어를 지원하며 계정이나 API 키가 필요 없습니다.

## v5.3.0 주요 변경 사항

- 자유 연출 207종과 레이아웃 8종을 합한 215종 모두에 표지가 있습니다. 새 화풍 6종에서는 캐릭터와 의상, 배경, 동작을 자유롭게 조합할 수 있습니다.
- ‘웜그레이 무광 과슈 일상화’는 따뜻한 회색 과슈에 가는 갈색 선을 녹여 냅니다. ‘흐린 날의 청회색 머릿결 소묘’는 차가운 빛 아래 머리카락을 한 올씩 그립니다.
- ‘레트로 필름 잡지 콜라주 2D’는 낮 풍경을 멀리까지 선명하게 담습니다. ‘한밤의 청록과 주황빛 보케 실사 합성 2D’는 멀리 있는 불빛을 부드럽게 흐리고, ‘거친 붓질의 거리 야경 실사 합성 2D’는 옷과 머리카락의 두툼한 붓 자국에 네온빛을 담습니다.
- 이 다섯 화풍은 캐릭터의 원래 신체 비율을 유지합니다. ‘레트로 팝 교차 해칭 SD 캐릭터’는 눈동자 색을 살리면서 2.5등신 캐릭터를 낮은 광각 시점과 촘촘한 빗금으로 그립니다.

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
