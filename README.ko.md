# 차원 공방 · Dimension Atelier

[온라인으로 열기](https://dimension-atelier.pages.dev) · [v5.4.0 다운로드](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.4.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT, Nano Banana, Midjourney V9용 이미지 프롬프트를 기기에서 직접 작성합니다. 인터페이스는 5개 언어를 지원하며 계정이나 API 키가 필요 없습니다.

## v5.4.0 주요 변경 사항

- 자유 연출에 6종을 추가해 213종이 되었습니다. 레이아웃 8종을 포함한 전체 221종에 표지가 있습니다. 새 화풍에서는 캐릭터와 의상, 배경, 동작을 자유롭게 조합할 수 있습니다.
- ‘어안 렌즈 글리치 서브컬처’는 선명한 눈매를 살리면서 청록색과 빨간색 물결로 화면 가장자리를 왜곡합니다. ‘어두운 청록빛 잔상 실사 합성 2D’는 길게 흐르는 빛을 배경으로 손으로 그린 인물을 돋보이게 합니다.
- ‘분홍 선과 망점의 모에 컬러 만화’는 광각 원근법으로 인물을 가까이 당깁니다. ‘코발트블루와 주황빛 노을의 극장판 애니’는 비에 젖은 바닥에 노을을 비춥니다. 이 네 화풍은 원래의 5.5~6등신 비율을 유지합니다.
- ‘형광 애시드 팝 방사형 낙서 치비’는 굵은 선과 형광 집중선으로 2~2.5등신을, ‘블랙과 핑크의 플랫 벡터 치비’는 얇은 윤곽선과 화면을 꽉 채운 분할 구도로 3등신을 표현합니다. 두 화풍 모두 헤어스타일과 머리색, 눈동자 색, 장신구를 유지합니다.

## 사용 방법

- 오프라인에서 모든 이미지를 보려면 Atelier_Full.html을 엽니다. Lite에서는 Atelier_Lite.html 옆에 Atelier_Covers_Pack.zip을 풀어 이미지가 ./covers/ 안에 들어가도록 한 뒤 새로 고칩니다.
- Chrome 또는 Edge의 확장 프로그램 관리 화면에서 개발자 모드를 켜고 Dimension-Atelier-Extension.zip을 푼 폴더를 로드합니다. 직접 호스팅하려면 Dimension-Atelier-i18n-web.zip을 정적 서버에 풉니다.
- 버전을 전환하기 전에 JSON 백업을 내보내세요. 백업 메뉴에서 누락된 기본 항목만 복원할 수 있으며 편집 내용과 직접 만든 항목은 유지됩니다.

## 화면 미리 보기

![메인 화면과 자유 연출 및 레이아웃으로 나뉜 화풍 라이브러리](docs/preview-main.png)
![세 가지 플랫폼을 지원하는 프롬프트 스튜디오와 무작위 생성 기능](docs/preview-workbench.png)

---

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
