# 차원 공방 · Dimension Atelier

[온라인으로 열기](https://dimension-atelier.pages.dev) · [v5.2.0 다운로드](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.2.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT, Nano Banana, Midjourney V9용 이미지 프롬프트를 기기에서 직접 작성합니다. 인터페이스는 5개 언어를 지원하며 계정이나 API 키가 필요 없습니다.

## v5.2.0 주요 변경 사항

- 자유 연출 201종과 레이아웃 8종을 합한 209종 모두에 표지가 있습니다. 새 화풍 6종은 캐릭터와 의상, 배경, 동작을 자유롭게 조합할 수 있습니다.
- ‘별밤의 흰 테두리 손그림 PV’는 굵은 먹선과 흰 테두리를 사용합니다. ‘직교 격자 레트로 SD 픽셀 아트’는 2등신 캐릭터를 반듯한 정사각 격자에 맞춥니다.
- ‘겨울 햇살 실사 합성 애니’는 차가운 햇살, ‘심야 플래시 서브컬처 실사 합성 2D’는 정면 플래시와 거친 빗금, ‘역광 필름 실사 합성 2D’는 35mm 필름과 금빛 역광이 특징입니다.
- ‘한여름 물빛 강한 역광 만화풍’은 흰 역광과 땀방울을 강조합니다. 미리 공개한 ‘은은한 빛과 말랑한 질감의 파스텔 1인칭 일러스트’도 포함했으며 손바닥 방향에 따라 손가락 위치를 조정합니다.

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
