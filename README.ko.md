# 차원 공방 · Dimension Atelier

[온라인으로 열기](https://dimension-atelier.pages.dev) · [v5.0.0 다운로드](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.0.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT, Nano Banana, Midjourney V9용 이미지 프롬프트를 기기에서 직접 작성합니다. 인터페이스는 5개 언어를 지원하며 계정이나 API 키가 필요 없습니다.

## v5.0.0 주요 변경 사항

- 보관 중이던 화풍 7종을 복원했습니다. 자유 연출 190종과 정교한 레이아웃 8종을 합한 198종 모두에 표지가 있습니다. 제3자 이미지 없이 오리지널 캐릭터 예시를 사용했습니다. 자유 화풍은 보라색 크리스털 물음표로 표시하며 항상 마지막에 배치합니다.
- Steam 스타일의 8개 분류 카드로 화풍을 탐색할 수 있습니다. CSS로 기존 표지를 사선으로 잘라 배치하고 테마 그라데이션과 중앙 캡슐형 라벨을 겹쳐 추가 이미지가 필요 없습니다. 이미지가 없는 Lite에서도 그라데이션 배경과 전체 검색, 한 번에 전체 목록으로 돌아가는 기능을 제공합니다.
- 빌드할 때 각 WebP의 너비가 512 px이고 크기가 80,000바이트 이하인지 검사합니다. 이전 표지를 다시 압축해 Full과 표지 팩의 크기를 줄였습니다. 소스 서식을 유지하면서 5개 언어 사전의 키를 공유하고 중복 문자열을 제거한 뒤 빌드 단계에서 압축해 Lite를 1,500,000바이트 이내로 유지합니다.
- Flat White의 외형을 5개 언어에서 통일했습니다. 쇄골 바로 위까지 오는 곱슬 단발을 묶지 않고 풀어 두며 오른쪽 귀 옆에 작은 모자를 씁니다. 기존 프랑스풍 클리어 라인 만화의 이름을 5개 언어에서 ‘서브컬처 스위트 고스 일러스트’로 바꿨습니다.

## 사용 방법

- 오프라인에서 모든 이미지를 보려면 Atelier_Full.html을 엽니다. Lite에서는 Atelier_Lite.html 옆에 Atelier_Covers_Pack.zip을 풀어 이미지가 ./covers/ 안에 들어가도록 한 뒤 새로 고칩니다.
- Chrome 또는 Edge의 확장 프로그램 관리 화면에서 개발자 모드를 켜고 Dimension-Atelier-Extension.zip을 푼 폴더를 로드합니다. 직접 호스팅하려면 Dimension-Atelier-i18n-web.zip을 정적 서버에 풉니다.
- 버전을 전환하기 전에 JSON 백업을 내보내세요. 백업 메뉴에서 누락된 기본 항목만 복원할 수 있으며 편집 내용과 직접 만든 항목은 유지됩니다. SHA256SUMS.txt로 배포 파일을 검증할 수 있습니다.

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
