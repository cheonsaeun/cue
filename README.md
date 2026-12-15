<p align="center">
  <img src="public/brand/thumbnail.svg" alt="cue. 로고" width="480">
</p>

# cue.

**이미지 위에서 개선점을 찾고, 다음 수정 방향을 고르는 모바일 AI 이미지 제작 실험**

서강대학교 아트&테크놀로지학과 졸업 프로젝트다. 식당 운영자가 비빔막국수 메뉴 사진을 만드는 상황에서 출발해, 같은 이미지를 두 가지 방식으로 다듬는 경험을 비교한다.

## 두 가지 데모

| [Version A](http://127.0.0.1:3000/demo/a) | [Version B](http://127.0.0.1:3000/demo/b) |
| --- | --- |
| **채팅으로 수정 요청하기** | **이미지에서 개선점 고르기** |
| 속마음 가이드를 따라 프롬프트를 쓰고, 이전 결과나 실제 메뉴 사진을 다시 첨부한다. | 이미지 위 번호를 눌러 AI 피드백을 확인하고, 반영할 항목과 조명 방향을 고른다. |

### 비빔막국수 메뉴 사진 만들기

| 첫 생성 이미지 | 배경을 정리한 버전 | 실물 사진과 조명을 반영한 버전 |
| :---: | :---: | :---: |
| <img src="public/images/makguksu/G01_initial.png" alt="오이와 김가루, 주변 소품이 보이는 첫 이미지" width="220"> | <img src="public/images/makguksu/G04_clean_background.png" alt="컵과 반찬을 제거해 음식에 집중한 이미지" width="220"> | <img src="public/images/makguksu/F01_natural_warm.png" alt="실물 참고 사진의 질감과 따뜻한 자연광을 적용한 이미지" width="220"> |

1. 실제 메뉴에 맞춰 오이를 열무김치로 바꾸고, 김가루와 배경의 소품을 정리한다.
2. 이전 이미지와 실제 막국수 사진을 참고해 면발, 양념, 고명의 질감과 조명을 다듬는다.
3. Version B에서는 전체 작업 기록을 열어 어떤 피드백과 참고 사진이 각 결과로 이어졌는지 살펴볼 수 있다.

두 데모는 같은 이미지 에셋과 Mock AI Provider를 사용한다. 이미지 생성, 촬영, 갤러리 선택은 시연용이며 외부 AI API 키와 카메라 권한이 필요 없다. A/B 데모는 현재 탭에서 작업 진행 상황을 저장하며, 데모 홈으로 돌아오면 두 세션을 초기화한다. Version A에서 저장한 사진은 시연 중 갤러리에서 다시 첨부할 수 있다.

## 데모 실행

```sh
pnpm install --frozen-lockfile
pnpm dev
```

[데모 선택 화면](http://127.0.0.1:3000/)에서 A 또는 B를 고른다. 브라우저에 저장된 작업을 이어서 보려면 [개발용 편집기](http://127.0.0.1:3000/demo/workspace)를 연다.

<details>
<summary>스마트폰에서 열기 · 배포 설정</summary>

- 스마트폰과 개발 머신을 같은 Wi-Fi에 연결하고, 개발 머신에서 `pnpm exec next dev --webpack --hostname 0.0.0.0`으로 실행한다. 스마트폰 브라우저에서 개발 머신의 로컬 IP와 포트 3000으로 접속한다.
- 자체 호스팅에서는 빌드 시 `SITE_URL`에 공개 사이트 주소를 설정한다. 링크 공유 이미지가 이 주소를 기준으로 연결된다.

</details>

## 설계 자료와 코드

- 배경과 제작 에셋은 [PROJECT_SPEC.md](PROJECT_SPEC.md), 모바일 화면과 인터랙션은 [MOBILE_UX_SPEC.md](MOBILE_UX_SPEC.md)에 정리했다.
- [Notion 플로우 설계](https://app.notion.com/p/cheonsaeun/4356c6e54639806d8328c9230cce4776)에서 모바일 작업 흐름을 볼 수 있다.
- 앱은 Next.js App Router, React, TypeScript, Zustand로 구현했다.

<details>
<summary>코드 구조와 에셋별 Annotation</summary>

| 위치 | 역할 |
| --- | --- |
| [src/app](src/app) | 데모 선택 화면, A/B 라우트, 사이트 메타데이터 |
| [src/components/demo](src/components/demo) | Version A 채팅과 모의 카메라·갤러리 |
| [src/components/mobile-editor](src/components/mobile-editor) | Version B 이미지 편집, AI 피드백, 작업 기록 지도 |
| [src/components/workspace](src/components/workspace) | 초기 3단 편집기 소스 |
| [src/data/makguksu](src/data/makguksu) | 15개 이미지와 제작 출처, 리뷰, Annotation 좌표 |
| [src/lib/ai/mock-provider.ts](src/lib/ai/mock-provider.ts) | 프롬프트와 선택에 대응하는 시연 이미지 및 리뷰 |
| [src/store/workspace-store.ts](src/store/workspace-store.ts) | 편집 버전, 부모 버전과 참고 이미지, 작업 상태 |

각 작업 버전은 자체 ID로 부모 버전과 참고 이미지를 기록한다. Annotation의 `[x, y, width, height]`는 이미지 좌측 상단을 원점으로 한 비율 좌표다. 아래 표는 에셋별로 검토한 시각적 특징을 기록한 것이다.

| 에셋 | 관찰 내용과 검토 영역 |
| --- | --- |
| G01 | 중앙에 보이는 오이와 김가루가 실제 고명과 같은지 질문 |
| G02 | 열무김치와 김가루가 보임. 양옆의 그릇 잘림과 촬영 분위기를 검토 |
| G03 | 어두운 배경과 음식 중심의 구도. 좌상단 컵, 우상단 반찬을 각각 지정 |
| G04 | 컵과 반찬이 사라짐. 앞쪽 면발, 왼쪽 양념과 참깨, 오른쪽 열무김치, 좌상단 배경과 조명을 별도로 검토 |
| R01 | 짙고 젖어 보이는 면과 그릇 안쪽의 반사. 중앙에서 하단까지 표시 |
| R02 | 밝은 나무 상판과 뚜렷한 반사. 그릇 윗부분과 상판을 함께 표시 |
| T01 | 어두운 촬영 배경 아래 앞쪽 면발의 경계가 비교적 부드러움 |
| T02 | 양념과 열무 줄기, 참깨의 국부 대비가 뚜렷함. 중앙 고명 영역 표시 |
| L01 | 밝은 회색 배경과 고르게 보이는 조명. 그릇 윤곽 주변 밝기를 검토 |
| L02 | 따뜻한 사선광과 나무 상판. 왼쪽 위에서 빛과 배경의 변화를 함께 확인 |
| S00 | 세로 실물 사진. 흰 그릇에 양념, 열무김치, 반쪽 달걀과 면이 나뉘어 배치됨 |
| F01 | 자연스러운 방향의 질감과 따뜻한 사선광. 음식 중앙의 배치와 제공량, 금속 그릇 사용을 확인 |
| F02 | 밝은 회색 배경과 균일한 빛. 좌상단에서 조명 차이를 확인 |
| F03 | 밝은 회색 배경과 밝고 고른 조명 아래 양념과 고명 질감이 또렷함 |
| F04 | 따뜻한 사선광과 금빛 반사. 좌상단 배경과 그릇에서 빛을 확인 |

</details>
