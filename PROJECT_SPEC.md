# Guided Creative Workspace — AI Art Director

## Product Specification & Implementation Brief

Version 1.0 / 2026.12.12  
Creative Capstone Design Project II  
Project Owner: 천사은

---

# 1. 프로젝트 배경

## 1.1 프로젝트 성격

본 프로젝트는 서강대학교 아트&테크놀로지학과 졸업 프로젝트로, 생성형 AI의 새로운 사용자 인터페이스를 제안하는 Experimental UX/UI Design 및 Speculative Design 프로젝트이다.

상용 서비스를 출시하거나 새로운 AI 모델을 개발하는 것이 목적은 아니다. 미래의 생성형 AI 인터페이스가 이상적으로 어떻게 작동할 수 있을지 제안하고, 기존 인터페이스와 비교하여 사용자 경험의 차이를 체감할 수 있는 고충실도 인터랙티브 프로토타입을 제작한다.

지도 교수와의 면담을 통해 실제 AI 모델 연동이나 완전한 기술적 구현보다 결과물의 참신성, 인터랙션 설계, 시각적 완성도 및 제안 방식의 효과성이 중요하다는 방향을 설정하였다.

최종 발표일은 2026년 12월 18일이다. 최종 보고서, 최대 3분의 프로젝트 영상, 인터랙티브 프로토타입 시연을 준비해야 한다.

## 1.2 문제 배경

생성형 AI의 대중화로 전문적인 디자인 및 사진 촬영 경험이 없는 사람도 이미지와 시각 콘텐츠를 쉽게 제작할 수 있게 되었다.

그러나 생성된 이미지를 평가하고 원하는 결과에 도달하기 위해서는 여전히 사용자의 시각적 판단과 수정 방향 설정 역량이 요구된다.

특히 AI로 제작한 음식 메뉴 이미지에서는 면발과 밥알 등의 과도한 디테일, 반복적인 패턴, 비현실적인 질감 및 색감이 부자연스러운 인상을 줄 수 있다. 실제 판매하는 음식과 생성 이미지의 차이 역시 소비자 신뢰에 영향을 미칠 수 있다.

이러한 현상은 AI Slop과 관련된 문제의식에서 출발하였으나, 본 프로젝트는 AI Slop 전체를 해결한다고 주장하지 않는다.

핵심적으로 탐구하는 영역은 생성형 AI의 결과물 평가, 수정 방향 설정, 반복적인 시각적 탐색을 지원하는 사용자 인터페이스이다.

## 1.3 기존 채팅형 인터페이스의 문제

- 사용자가 결과물의 문제점을 직접 발견해야 한다.
- 추상적인 시각적 의도를 구체적인 자연어 지시로 표현해야 한다.
- 이미지를 수정하는 과정에서 유지하고 싶었던 속성까지 달라질 수 있다.
- 생성 기록이 시간순으로 누적되어 과거 이미지 비교와 재활용이 번거로울 수 있다.
- 서로 다른 이미지에서 마음에 드는 요소를 선택적으로 가져오기 어렵다.
- 실제 상품 정보와 생성된 이미지의 스타일이 명확히 구분되어 관리되지 않는다.

이러한 문제는 모든 기존 AI 도구에서 동일하게 나타난다는 의미가 아니다. 본 프로젝트에서는 일반적인 선형 채팅 기반 생성 경험을 비교 대상으로 선정한다.

## 1.4 실제 실험에서 발견한 문제

비빔막국수 메뉴 이미지 생성 실험을 진행하였다.

초기 프롬프트는 디자인 비전문가가 입력할 법한 간단한 자연어로 작성하였으며, 결과물을 보면서 여러 차례 수정하였다.

실험 과정에서 실제 메뉴와 다른 재료, 그릇의 잘림, 불필요한 배경 요소, 인위적인 질감 등의 문제를 수정하였다.

질감 개선 결과가 만족스럽지 않아 이전 이미지를 다시 첨부하는 과정도 발생하였다.

최종적으로는 실제 메뉴 사진을 주요 레퍼런스로 활용하고, 기존 생성물에서 선호하는 질감과 조명을 가져와 조합하는 방식으로 최종 이미지를 제작하였다.

실험 기록 및 전체 이미지 원본:

https://app.notion.com/p/cheonsaeun/4346c6e546398066acd2c768c3bdc36e?source=copy_link

초기 및 중간 에셋 제작에는 GPT-5.6을 선택한 ChatGPT 환경을, 최종 에셋 F01~F04 제작에는 GPT-6을 선택한 환경을 활용하였다.

이는 AI 모델의 성능 비교 실험이 아니다. 모델 선택, 프롬프트, 레퍼런스가 함께 변경되었으므로 이미지 품질 개선을 특정 대화 모델이나 제안 UI의 효과로 단정하지 않는다.

---

# 2. 서비스 정의

## 2.1 Working Title

Guided Creative Workspace

Core Concept: AI Art Director

별도 브랜드명은 확정하지 않았다. 프로토타입의 제품명을 임의로 확정할 필요는 없으며 초기에는 위 명칭을 사용한다.

## 2.2 Design Question

디자인 비전문가가 AI 이미지의 개선 가능성을 발견하고, 다양한 시각적 대안을 탐색하고, 원하는 요소를 선택적으로 조합할 수 있도록 생성형 AI 인터페이스를 어떻게 재설계할 수 있을까?

## 2.3 Product Vision

사용자의 창작 목적을 이해하고, 시각적인 개선 가능성을 발견하며, 구체적인 수정 대안을 제공하고, 과거의 창작 과정을 재활용할 수 있도록 지원하는 AI 창작 워크스페이스를 제안한다.

AI는 생성 도구이자 능동적인 창작 파트너인 AI Art Director의 역할을 수행한다.

## 2.4 Core Interaction Pillars

### 1. Visual Critique

AI가 이미지의 개선 가능성을 발견하고, 이미지 위 영역별 주석과 이해하기 쉬운 피드백을 제공한다.

### 2. Visual Exploration

텍스트만으로 설명하기 어려운 수정 방향을 여러 이미지 대안으로 보여준다.

### 3. Selective Refinement

사용자가 유지하고 싶은 요소와 변경하고 싶은 요소를 구분하고 선택할 수 있도록 한다.

### 4. Semantic History & Remix

이전 생성물을 시각적으로 탐색하고, 원하는 버전으로 돌아가거나 여러 이미지의 특정 속성을 가져와 새로운 결과물을 만들 수 있도록 한다.

### 5. Reference Grounding

실제 상품의 사진 및 확인된 정보를 창작 스타일과 구분하여 관리하고, 최종 이미지 생성 시 실제 상품의 특징을 참고할 수 있도록 한다.

## 2.5 Design Principles

- Proactive Guidance: 사용자가 요청하기 전에 개선 가능성을 적절히 발견하여 제안한다.
- Visual-first: 시각적 의도를 가능한 한 이미지와 직접 조작으로 전달하도록 지원한다.
- User Agency: AI가 모든 결정을 대신 내리지 않으며 사용자가 제안을 수용하거나 거절할 수 있다.
- Reversible Exploration: 새로운 수정이 기존 결과를 덮어쓰지 않는다.
- Selective Inheritance: 이미지 전체 외에 질감과 조명 등의 개별 속성을 재사용할 수 있다.
- Contextual Evaluation: 이미지의 사용 목적에 따라 검토 기준이 달라진다.
- Reference Awareness: 실제 상품 정보와 창작을 위해 변경 가능한 속성을 구분한다.

---

# 3. 타깃 사용자 및 대표 시나리오

## 3.1 Target User

전문적인 디자인, 사진 촬영, 프롬프트 작성 역량이 부족하지만 AI를 활용해 실용적인 시각 콘텐츠를 제작하려는 사용자.

대표 사용자: 개인 한식당 운영자.

## 3.2 Main Scenario

개인 한식당 사장님이 새 메뉴판에 사용할 비빔막국수 사진을 제작한다.

사용자는 전문적인 식당 느낌의 사진을 원하지만 구체적인 촬영 및 디자인 용어에는 익숙하지 않다.

실제 판매 메뉴에는 다음 재료가 포함된다.

- 메밀면
- 붉은 비빔 양념장
- 열무김치
- 삶은 달걀 반 개
- 소량의 참깨

오이와 김가루는 포함하지 않는다.

메뉴의 실제 구성은 유지해야 하지만 촬영 구도, 배경, 조명, 그릇 등은 홍보 이미지 제작을 위한 스타일링 요소로 다룰 수 있다. 그릇 변경 등의 요소는 최종 사용 전에 사용자가 확인할 수 있도록 한다.

사용자는 처음부터 실제 상품 사진을 첨부하지 않고 간단한 프롬프트로 이미지를 생성한다.

이후 AI 생성물을 반복적으로 수정하고 질감 및 조명 방향을 탐색한다. 최종 단계에서 실제 메뉴 사진을 추가하고 기존 생성물에서 선호하는 속성을 활용하여 최종 이미지를 완성한다.

이 프로젝트에서는 위 메뉴 시나리오 하나에 집중한다. 일반적인 이미지 생성 플랫폼 전체를 구현하지 않는다.

---

# 4. 이미지 에셋 및 실험 기록

## 4.1 Asset Manifest

노션 페이지에는 총 15개의 이미지가 기록되어 있다.

아래 ID를 프로토타입의 표준 에셋 ID로 사용한다. F01~F04 외 중간 에셋의 ID는 개발 편의를 위해 새롭게 지정한 것이다.

| ID | 노션 내 위치 | 이미지 내용 및 생성 조건 | 용도 |
|---|---:|---|---|
| G01 | 1번째 | 최초 비빔막국수 생성 | 초기 문제 발견 |
| G02 | 2번째 | 그릇 전체 표시, 오이 대신 열무김치 | 메뉴 조건 수정 |
| G03 | 3번째 | 더 전문적으로 보이도록 | 스타일 개선 |
| G04 | 4번째 | 뒤에 있는 컵과 반찬 제거 | 핵심 탐색 기준 이미지 |
| R01 | 5번째 | 질감이 AI스럽다는 요청에 대한 첫 번째 결과 | 미채택 수정안 |
| R02 | 6번째 | 동일 요청 아래 기록된 두 번째 결과 | 미채택 수정안 |
| T01 | 7번째 | 전문적인 느낌 유지, 면/소스/김치의 현실적인 질감 | 질감 대안 A |
| T02 | 8번째 | 전문적인 느낌 유지, 더 선명한 질감 | 질감 대안 B |
| L01 | 9번째 | 밝고 깨끗한 느낌 | 조명 대안 A |
| L02 | 10번째 | 따뜻한 자연광 느낌 | 조명 대안 B |
| S00 | 11번째 | 실제 메뉴 사진 | 상품의 기준 이미지 |
| F01 | 12번째 | 실제 사진 + 현실적 질감 + 따뜻한 자연광 | 대표 최종 결과 |
| F02 | 13번째 | 현실적 질감 + 밝고 깨끗한 조명 | 최종 조합 대안 |
| F04 | 14번째 | 선명한 질감 + 따뜻한 자연광 | 최종 조합 대안 |
| F03 | 15번째 | 선명한 질감 + 밝고 깨끗한 조명 | 최종 조합 대안 |

주의: 노션에서 F04가 F03보다 먼저 배치되어 있다. 파일명 지정 과정에서 두 이미지를 혼동하지 않는다.

## 4.2 Local File Structure

실제 이미지 파일은 사용자가 제공한다. 코드 개발 전에 이미지 파일의 존재 여부 및 내용을 확인한다.

```text
public/
  images/
    makguksu/
      S00_original.png
      G01_initial.png
      G02_menu_correction.png
      G03_professional.png
      G04_clean_background.png
      R01_rejected_texture.png
      R02_rejected_texture.png
      T01_natural_texture.png
      T02_sharp_texture.png
      L01_clean_light.png
      L02_warm_light.png
      F01_natural_warm.png
      F02_natural_clean.png
      F03_sharp_clean.png
      F04_sharp_warm.png
```

이미지를 새로 생성하거나 임의의 스톡 이미지로 대체하지 않는다.

최초 이미지 G01은 가로 3:2에 가깝고, 실제 사진 S00은 세로형이다. 원본 비율을 유지하며, 전체 이미지를 표시하는 Canvas에서는 object-fit: contain 방식 등을 사용한다.

히스토리 썸네일은 필요에 따라 일정한 크기의 프레임 안에서 표시하되 음식의 중요한 부분이 과도하게 잘리지 않도록 한다.

## 4.3 Logical Version Relationships

프로토타입의 사용자 경험을 위해 다음 관계를 사용한다.

```text
G01
 └─ G02
     └─ G03
         └─ G04
             ├─ R01  [optional / rejected]
             ├─ R02  [optional / rejected]
             ├─ T01  [natural texture]
             ├─ T02  [sharp texture]
             ├─ L01  [clean light]
             └─ L02  [warm light]

T01 + L02 + S00 → F01
T01 + L01 + S00 → F02
T02 + L01 + S00 → F03
T02 + L02 + S00 → F04
```

S00은 G01의 부모 이미지가 아니다. 최종 생성 시 사용되는 실제 상품 레퍼런스이다.

F02~F04의 실제 에셋 제작 과정은 아래와 같이 기록되어 있다.

- F01: 실제 사진과 질감/조명 대안을 참조하여 제작
- F02: F01 기반으로 밝고 깨끗한 조명 방향 반영
- F04: F01 기반으로 선명한 질감 반영
- F03: F02 기반으로 선명한 질감 반영

따라서 실제 에셋 제작 이력(production provenance)과 프로토타입에서 사용자가 선택한 생성 관계(interaction lineage)를 데이터에서 구분한다.

프로토타입의 Semantic Remix는 이상적인 UX를 시각화하기 위한 시뮬레이션이다.

---

# 5. 애플리케이션 구조

## 5.1 Routes

```text
/                  Demo Launcher
/demo/chat         AS-IS Linear Chat
/demo/workspace    TO-BE Guided Creative Workspace
```

Demo Launcher는 졸업 프로젝트의 두 가지 비교 체험에 진입하는 간단한 화면이다. 마케팅 랜딩 페이지처럼 과도하게 디자인하지 않는다.

- Conventional Chat
- Guided Creative Workspace
- Start / Resume
- Reset Demo

실제 서비스의 UI 내부에 불필요하게 AS-IS/TO-BE 설명이 계속 표시되지 않도록 한다. 비교 모드 전환은 공통 Demo Menu에 배치한다.

## 5.2 Core Workspace Layout

메인 화면은 데스크톱 창작 도구 형태의 3단 워크스페이스로 구성한다.

```text
┌──────────────────────────────────────────────────────┐
│ Project / Brief / Reference / Undo / Compare / Export│
├──────────────┬───────────────────────┬───────────────┤
│              │                       │               │
│ Creative     │                       │ AI Art        │
│ History      │    Image Canvas       │ Director      │
│              │                       │               │
│ Visual DAG   │ Current image         │ Review        │
│              │ Annotations           │ Suggestions   │
│              │ Comparison            │ Alternatives  │
│              │                       │ Keep & Change │
│              ├───────────────────────┤               │
│              │ Natural language      │ Generate      │
│              │ input                 │               │
└──────────────┴───────────────────────┴───────────────┘
```

권장 데스크톱 기준: 1440×900 이상.

- Header: 56px 내외
- Left sidebar: 약 250~290px
- Right sidebar: 약 340~380px
- Center canvas: 나머지 가변 너비
- Natural-language input: 중앙 하단에 배치
- 주요 화면은 전체 페이지 스크롤보다 패널별 내부 스크롤 사용

1280px 너비에서도 핵심 플로우를 사용할 수 있어야 한다. 모바일 전용 UI는 개발 범위에서 제외한다.

## 5.3 Header

표시 요소:

- Product name
- 프로젝트명: 비빔막국수 메뉴 사진
- Project Brief
- Reference
- Undo
- Compare
- Export
- Demo Menu

Project Brief와 Reference는 Drawer 또는 Popover 형태로 열 수 있다. 별도 페이지 이동을 최소화한다.

---

# 6. 핵심 UI 컴포넌트

## 6.1 Project Brief

AI가 이해하고 있는 현재 프로젝트의 목적과 조건을 확인하고 수정할 수 있는 공간이다.

기본 항목:

- 제작 목적: 식당 메뉴판
- 음식 종류: 비빔막국수
- 원하는 느낌: 전문적인 식당 메뉴 사진
- 확정된 메뉴 조건: 사용자 확인에 따라 점진적으로 추가
- 실제 상품 사진: 미첨부 / 첨부 완료
- 유지 조건: 사용자 선택에 따라 추가

초기 상태에서 열무김치 등의 세부 메뉴 정보를 미리 알고 있는 것처럼 표시하지 않는다.

사용자가 G02 단계에서 재료와 구도를 확인하면 다음 조건을 Project Brief에 저장한다.

- 오이 제외
- 김가루 등 실제 메뉴에 없는 고명 제외
- 열무김치 사용
- 그릇 전체가 보이도록 구성
- 달걀 반 개 유지

AI가 이후 제안하거나 이미지를 생성할 때 해당 조건을 참조한다는 경험을 제공한다.

## 6.2 Creative History

React Flow 기반의 시각적 버전 관리 인터페이스.

각 노드는 다음 정보를 포함한다.

- 이미지 썸네일
- 버전 번호 또는 짧은 작업명
- 적용된 주요 수정 사항
- 현재 선택 여부
- 즐겨찾기 또는 선호 속성 표시
- 미채택 여부

노드 예시:

- 최초 생성
- 메뉴 구성 수정
- 전문적인 스타일
- 배경 정리
- 자연스러운 질감
- 선명한 질감
- 밝은 자연광
- 따뜻한 자연광

사용자는 다음 행동을 할 수 있다.

1. 노드 선택: 해당 이미지를 Canvas에 표시한다.
2. 이전 버전에서 수정: 기존 버전을 유지한 채 새 분기를 생성한다.
3. 여러 노드 비교: Compare Mode로 연결한다.
4. 이미지의 특정 속성 가져오기: Compose Tray에 추가한다.
5. 전체 기록 보기: 확장 가능한 History Canvas를 표시한다.

노드 자동 배치, 확대, 축소, Pan을 지원한다.

사용자가 ComfyUI와 같이 기술적인 노드를 연결하거나 파라미터를 설정할 필요는 없다.

기본 사이드바에서는 기록의 단순한 형태를 보여주고, 확장 모드에서 전체 DAG 관계를 탐색할 수 있도록 한다.

시각적 대안을 단순히 확인한 것만으로 정식 버전 노드를 생성하지 않는다. 해당 대안을 적용하거나 저장하거나 Remix에 활용할 때 노드를 등록한다.

Reference 관계와 이미지 수정 관계는 연결선의 스타일을 구분한다. 여러 부모를 가진 노드도 지원한다.

## 6.3 Image Canvas

현재 선택된 이미지가 화면의 중심이 되어야 한다.

주요 기능:

- 이미지 원본 비율 표시
- Zoom / Fit
- AI 피드백 Annotation 표시
- 피드백 선택 시 해당 영역 강조
- 영역 확대 보기
- 원본 및 다른 버전과 비교
- 이미지의 특정 요소 선택
- Annotation 표시/숨기기

AI의 Annotation은 이미지 위에 SVG Overlay로 표시한다.

좌표는 픽셀 고정값 대신 0~1의 정규화된 상대 좌표를 사용한다. 이미지의 실제 렌더링 영역에 맞춰 위치를 변환해야 한다.

이미지 바깥의 여백이나 object-fit으로 발생하는 letterbox 영역을 좌표 기준에 포함하지 않는다.

Annotation은 선택된 리뷰와 양방향으로 연결한다.

- Canvas의 Annotation을 클릭하면 관련 AI 리뷰를 강조한다.
- AI 리뷰를 클릭하면 Canvas의 해당 영역을 강조하고 필요 시 확대한다.
- 다른 버전으로 이동하면 해당 버전의 Annotation과 리뷰가 표시된다.

## 6.4 AI Art Director Panel

프로젝트의 핵심 컴포넌트이다.

단순한 Chatbot Sidebar 형태보다 능동적인 리뷰, 시각적인 수정 대안, 선택 가능한 조건을 중심으로 구성한다.

패널은 현재 상황에 따라 다음 모드로 전환한다.

- Review
- Explore
- Refine
- Compose
- Final Check

사용자가 한 화면에서 모든 기능을 동시에 볼 필요는 없다. 현재 과업에 필요한 정보와 조작을 우선하여 표시한다.

### 리뷰 카드의 구조

- Review category
- 짧고 직관적인 제목
- 해당 영역
- 문제 또는 제안에 대한 설명
- 가능한 조치
- 사용자 선택: 적용 / 탐색 / 무시

리뷰 유형은 아래와 같이 구분한다.

1. Menu Accuracy: 사용자에게 확인된 실제 메뉴 정보와 다른 부분
2. Visual Realism: 인위적인 질감 및 시각 표현
3. Composition: 메뉴 사진으로서의 구도와 배경
4. Creative Direction: 조명, 분위기 등의 선택적인 미적 제안

메뉴 정보가 확정되기 전에는 특정 재료가 잘못되었다고 단정하지 않는다.

미적 제안에는 오류나 위험을 나타내는 강한 경고 표현을 사용하지 않는다.

### Visual Alternatives

특정 수정 방향을 선택했을 때 해당하는 두 가지 대안 이미지를 나란히 표시한다.

Texture:

- T01: 자연스러운 질감
- T02: 선명한 질감

Lighting:

- L01: 밝고 깨끗한 느낌
- L02: 따뜻한 자연광

각 이미지에 짧은 설명을 제공한다.

대안을 클릭하면 Canvas에서 크게 미리 볼 수 있다. 미리보기와 실제 버전 적용을 구분한다.

- Preview
- Apply this direction
- Save preferred attribute
- Back to review

## 6.5 Keep & Change

AI가 현재 이미지에서 유지할 수 있는 의미적 속성을 정리해 보여준다.

대표 속성:

- 실제 메뉴 구성
- 음식의 제공량
- 면과 양념의 질감
- 고명 배치
- 조명
- 촬영 구도
- 그릇
- 배경

유지할 속성은 Lock 또는 Keep 상태로 표시한다.

특정 수정안을 선택하면 AI가 관련 변경 조건을 제안하며 사용자는 이를 확인하거나 조정할 수 있다.

현재 구현에 대응하는 실제 에셋이 없는 자유로운 조합은 생성할 수 없다. 해당 제약은 데모임을 안내하거나 지원하지 않는 조작을 비활성화한다.

유지 조건을 UI에서 표시한다고 해서 실제 모델이 픽셀 단위로 모든 조건을 완벽히 유지한다는 의미는 아니다.

## 6.6 Reference Grounding

실제 상품 사진을 추가하고 관리하는 인터페이스이다.

S00 이미지를 사용하며 다음과 같은 상태를 지원한다.

- No product reference
- Reference added
- Reference confirmed

실제 사진을 첨부하면 AI가 참고할 대상과 변경 가능한 스타일을 구분하는 화면을 제공한다.

상품의 기준:

- 메밀면
- 비빔 양념
- 열무김치
- 달걀
- 실제 음식의 구성 및 양

창작 가능한 표현:

- 촬영 구도
- 배경
- 조명
- 질감의 시각적 표현
- 그릇 스타일

실제 상품과 이미지가 얼마나 일치하는지 최종적으로 사용자가 확인하도록 한다.

현재 데모에서는 제공된 S00만 사용한다. 임의의 사용자 업로드 파일을 AI가 실제로 분석하는 기능은 구현하지 않는다.

## 6.7 Compose Tray / Semantic Remix

본 프로젝트의 주요 시그니처 인터랙션이다.

여러 버전의 이미지에서 필요한 속성만 가져와 새로운 결과를 생성할 수 있도록 한다.

Compose Tray에는 다음 세 가지 레퍼런스 슬롯이 존재한다.

- Product Reference
- Texture Reference
- Lighting Reference

대표 조합:

- Product Reference: S00
- Texture Reference: T01
- Lighting Reference: L02

각 슬롯에는 이미지 썸네일, 가져올 속성, 원본 버전명, 제거 버튼이 표시된다.

이미지 노드의 메뉴에서 특정 속성을 가져오거나 Compose Tray에서 직접 이미지를 선택하는 방식을 모두 고려한다.

Drag & Drop은 추가적인 시각적 인터랙션으로 구현할 수 있다. 다만 버튼을 통한 선택 방식도 제공하여 조작에 어려움이 없도록 한다.

선택한 속성이 현재 어떤 이미지에서 가져온 것인지 명확히 표시한다.

Generate 버튼을 클릭하면 조합 결과를 생성하는 과정을 시뮬레이션하고, 대응하는 F01~F04 이미지를 표시한다.

새로운 최종 이미지 노드는 선택한 질감 및 조명 버전과 연결한다. 실제 상품 사진과의 관계는 별도 Reference 연결선 또는 출처 표시로 나타낸다.

---

# 7. 상세 TO-BE 사용 플로우

## Scene 01 — Initial Generation

시작 상태: 아직 생성된 이미지가 없는 프로젝트.

사용자가 다음 요청을 입력한다.

“메뉴판에 어울리는 비빔 막국수 사진 만들어줘 전문적인 식당 느낌”

실제 실험의 최초 프롬프트와 동일하게 사용한다.

Mock Provider는 G01을 반환한다.

G01을 Canvas에 표시하고 Creative History에 첫 번째 노드를 추가한다.

AI Art Director는 사용 목적이 식당 메뉴판임을 바탕으로 이미지 검토를 제안한다.

## Scene 02 — Menu Accuracy & Composition

G01의 그릇 잘림과 메뉴 재료를 검토한다.

피드백 예시:

- 메뉴 사진에서 그릇의 일부가 잘려 있어요. 그릇 전체가 보이도록 조정할 수 있어요.
- 실제 식당에서 사용하는 고명과 재료가 맞는지 확인해 주세요.

AI는 실제 메뉴에 어떤 재료가 사용되는지 질문하거나 확인할 수 있도록 한다.

사용자 입력:

“그릇이 잘리지 않고 전체가 보이도록 하고, 우리 식당은 오이 대신 열무 김치만 들어가”

또는 UI에서 같은 조건을 선택한다.

확인된 조건은 Project Brief에 저장한다.

수정 후 G02를 표시한다.

## Scene 03 — Professional Style

사용자는 메뉴 사진이 더 전문적으로 보였으면 한다.

실제 실험 프롬프트:

“더 전문적으로 보이도록”

AI Art Director는 추상적인 요청을 구체화하여 전문적인 음식 사진의 느낌을 제안한다.

예를 들어 음식 중심의 구도, 촬영 분위기 및 배경 정리를 검토할 수 있다.

G03에 실제로 반영된 변화에 맞추어 설명을 작성한다.

Generate 또는 적용 버튼으로 G03을 표시한다.

## Scene 04 — Remove Distractions

AI Art Director가 배경에 있는 불필요한 요소를 표시한다.

예시 리뷰:

“배경에 있는 소품과 반찬이 메뉴 자체에 집중하는 것을 방해할 수 있어요.”

사용자가 해당 영역을 선택한 뒤 제거를 요청한다.

실제 실험 프롬프트:

“뒤에 있는 다른 컵이랑 반찬은 지워”

G04를 표시한다.

이때 사용자가 마음에 들어 하는 전문적인 촬영 구도 및 배경을 이후 작업에서 유지할 수 있도록 한다.

G04를 핵심 탐색 기준 이미지로 사용한다.

## Scene 05 — Visual Critique

G04가 표시되면 AI Art Director의 질감 검토가 활성화된다.

주요 피드백 예시:

1. 면발의 표현: 면이 지나치게 또렷하거나 인위적으로 정리된 인상을 줄 수 있음.
2. 양념의 표현: 강한 반사와 디테일이 실제 음식과 다른 느낌을 줄 수 있음.
3. 작은 재료의 표현: 참깨와 김치의 디테일이 과도하게 강조될 수 있음.
4. 촬영 분위기: 메뉴 사진의 목적에 맞는 다른 조명 방향을 탐색할 수 있음.

실제로 이미지에서 확인되는 내용에 한해서 Annotation과 리뷰를 작성한다.

사용자가 리뷰를 선택하면 해당 영역이 확대되거나 강조된다.

대표 TO-BE 경로에서는 R01/R02를 거치지 않고 Visual Alternatives로 이동할 수 있도록 한다.

선택적 경로로 “더 현실적으로 해줘”와 같은 자유 수정 요청을 입력하면 R01/R02를 탐색할 수 있도록 한다.

마음에 들지 않는 결과는 미채택 상태로 남길 수 있으며 G04로 돌아갈 수 있다.

## Scene 06 — Texture Exploration

G04의 질감 관련 리뷰에서 “다른 질감 탐색”을 선택한다.

두 가지 결과를 제시한다.

T01 — 자연스러운 질감

면, 소스 및 김치의 표현을 실제 음식에 가까운 방향으로 탐색한 이미지.

T02 — 선명한 질감

음식의 디테일을 좀 더 또렷하게 표현하는 방향의 이미지.

사용자는 각각을 Preview하거나 크게 비교할 수 있다.

선호하는 결과를 적용하면 새로운 히스토리 노드가 추가된다.

대표 시연에서는 T01의 질감을 선택한다.

“이 질감 유지” 또는 “질감 가져오기”를 선택하면 Compose Tray에 저장한다.

## Scene 07 — Lighting Exploration

사용자는 G04 노드를 다시 선택한다.

현재 작업하던 질감 대안 T01을 덮어쓰지 않고 다른 조명 방향으로 탐색한다.

L01 — 밝고 깨끗한 느낌

L02 — 따뜻한 자연광 느낌

대표 시연에서는 L02의 조명을 선택한다.

Compose Tray에 해당 조명 속성을 추가한다.

Creative History에서는 질감과 조명 탐색 경로가 별도로 표시된다.

## Scene 08 — Reference Grounding

사용자가 서로 다른 이미지에서 선호하는 속성을 선택한 상태이다.

AI Art Director는 메뉴판에 실제 상품과의 일치성이 중요하다는 점을 안내한다.

예시 메시지:

“현재 이미지들의 분위기는 정리되었어요. 실제 음식 사진이 있다면 메뉴의 구성과 재료를 참고해 최종 이미지를 더 충실하게 제작할 수 있어요.”

사용자는 준비된 실제 메뉴 사진 S00을 Product Reference로 추가한다.

UI에서 실제 음식의 구성과 촬영 스타일이 구분되어 표시된다.

실제 사진은 최초 생성부터 있었던 레퍼런스가 아니라 이 단계에서 추가된 레퍼런스이다.

## Scene 09 — Compose & Generate

Compose Tray:

- 실제 상품: S00
- 질감: T01
- 조명: L02

유지 조건:

- 확인된 실제 메뉴 구성
- 전문적인 촬영 구도
- 정돈된 배경

Generate를 선택하면 F01을 반환한다.

AI가 어떤 레퍼런스의 어떤 속성을 활용했는지 짧게 보여준다.

새로운 노드 F01을 History에 추가한다.

사용자는 다음 조합도 탐색할 수 있다.

| Texture | Lighting | Result |
|---|---|---|
| T01 | L02 | F01 |
| T01 | L01 | F02 |
| T02 | L01 | F03 |
| T02 | L02 | F04 |

## Scene 10 — Final Review

다음 세 이미지를 비교한다.

- 최초 생성물 G01
- 실제 메뉴 사진 S00
- 최종 생성물 F01~F04 중 선택된 버전

AI Art Director는 변경된 부분과 사용자 선택을 요약한다.

- 확인된 메뉴 정보 반영
- 선택한 질감 방향 반영
- 선택한 조명 방향 반영
- 전문적인 촬영 스타일 유지

실제 상품과 정확히 일치한다는 보증이나 근거 없는 품질 점수를 제공하지 않는다.

사용자에게 실제 재료와 제공량 등의 최종 확인을 요청한다.

Export 버튼은 현재 선택된 실제 로컬 이미지 에셋을 다운로드하도록 구현한다.

---

# 8. AS-IS Linear Chat Mode

## 8.1 목적

현재 일반적인 대화형 AI 이미지 생성 경험을 재현하여 제안하는 워크스페이스와의 차이를 비교한다.

특정 상용 제품의 디자인을 완전히 복제할 필요는 없다.

기존 방식이 의도적으로 열등하게 보이도록 기능을 제한하지 않는다.

두 모드에서 동일한 이미지 에셋과 동일한 제작 과업을 사용한다.

## 8.2 인터페이스

- 중앙의 시간순 채팅 기록
- 사용자 프롬프트
- AI 생성 이미지
- 이미지 크게 보기
- 이미지 첨부
- 이전 이미지 참조
- 자연어 수정 요청
- 이미지 다운로드

각 이미지와 프롬프트가 순서대로 쌓이는 구조이다.

## 8.3 실제 실험 기반 채팅 흐름

| Turn | 사용자 프롬프트 또는 행동 | 출력 |
|---|---|---|
| 1 | 메뉴판에 어울리는 비빔 막국수 사진 만들어줘 전문적인 식당 느낌 | G01 |
| 2 | 그릇이 잘리지 않고 전체가 보이도록 하고, 우리 식당은 오이 대신 열무 김치만 들어가 | G02 |
| 3 | 더 전문적으로 보이도록 | G03 |
| 4 | 뒤에 있는 다른 컵이랑 반찬은 지워 | G04 |
| 5 | 질감이 AI스럽게됐어. 더 현실적으로해줘 | R01 또는 R02 |
| 6 | G04 다시 첨부 후 전문적인 느낌은 유지하되 질감만 현실적으로 요청 | T01 |
| 7 | G04 기반 선명한 질감 요청 | T02 |
| 8 | 밝고 깨끗한 느낌 요청 | L01 |
| 9 | 따뜻한 자연광 느낌 요청 | L02 |
| 10 | S00 및 선호하는 질감/조명 이미지 첨부 후 구체적인 조합 요청 | F01~F04 |

사용자가 실제로 모든 대안을 생성할 필요는 없다. 선택한 질감과 조명 방향에 따라 분기할 수 있도록 한다.

대표 영상에서는 G01 → G02 → G03 → G04 → R01 → G04 재첨부 → T01 → L02 → F01의 흐름을 보여준다.

AS-IS에서도 실제로 가능했던 이미지 참조와 수정 방식을 지원한다.

## 8.4 Mock Chat 입력 처리

자유 텍스트를 실제 LLM처럼 이해하는 기능은 제공하지 않는다.

현재 버전, 입력 문구, 선택한 첨부 이미지 및 시나리오에서 지원하는 수정 유형을 조합하여 결과 에셋을 매핑한다.

지원하는 의미:

- 최초 메뉴 사진 생성
- 그릇 전체 표시 및 열무김치 변경
- 전문적인 촬영 스타일
- 컵과 반찬 제거
- 현실적인 질감
- 선명한 질감
- 밝고 깨끗한 조명
- 따뜻한 자연광
- 실제 사진 및 속성 조합

가능하면 의미가 비슷한 표현도 처리하도록 간단한 키워드 매핑을 작성한다.

지원하지 않는 입력에는 임의의 다음 이미지를 보여주지 않는다. 대신 현재 데모에서 지원하는 수정 방향을 안내하거나 재시도할 수 있도록 한다.

시연자가 필요할 때 사용할 수 있는 예시 프롬프트는 선택적으로 제공한다.

---

# 9. 디자인 및 시각적 완성도

## 9.1 Overall Direction

High-fidelity professional creative workspace.

전문적인 AI 창작 도구처럼 정교한 인상을 주되 디자인 비전문가도 쉽게 이해할 수 있는 인터페이스.

참고할 수 있는 제품 경험:

- Midjourney의 시각적 생성물 탐색
- Figma의 Canvas와 Inspector
- Adobe Firefly Boards의 시각적 레퍼런스 활용
- ComfyUI의 시각적 연결 관계
- ChatGPT의 자연어 기반 입력

각 제품의 기능과 화면을 그대로 조합하는 방식은 피한다.

## 9.2 Visual Language

- 밝은 Neutral UI를 기본 테마로 사용
- 이미지가 화면의 가장 중요한 시각 요소가 되도록 구성
- 절제된 보라색 또는 인디고 Accent Color
- 명확한 Typography Hierarchy
- 적절한 이미지 크기 및 여백
- 과도한 카드, 둥근 모서리, 컬러 배지, 그래디언트 지양
- 단순한 아이콘과 직관적인 텍스트
- 한국어 UI 기본
- 전문적인 기능명은 필요 시 짧은 영어 명칭 병기

추천 디자인 토큰:

```text
Background:    #F7F8FA
Surface:       #FFFFFF
Canvas:        #ECEEF1
Border:        #E2E4E9
Text primary:  #20242B
Text muted:    #737986
Accent:        #6D68BE
Accent subtle: #F0EEF9
Warning:       #B86B45
Success:       #438268
```

폰트는 Pretendard 또는 시스템 기반 한국어 산세리프 계열을 사용한다. 오프라인 시연 시 외부 폰트 CDN에 의존하지 않도록 한다.

## 9.3 Motion

Motion은 사용자 행동과 상태 변화의 관계를 설명하는 데 활용한다.

주요 모션:

- AI 리뷰가 표시되면서 이미지 위 Annotation이 등장
- 리뷰를 클릭하면 해당 영역이 강조
- 대안 선택 시 Canvas 미리보기 전환
- 이미지 생성 후 새로운 노드가 History에 추가
- 선택한 속성이 Compose Tray로 이동
- 서로 다른 레퍼런스의 조합 후 새로운 결과 이미지 표시

장식적인 애니메이션보다 시각적 인과관계의 전달을 우선한다.

Mock 생성 대기 시간은 약 0.5~1.2초의 짧은 연출로 시작하며, 시연을 위해 지연을 생략할 수 있도록 한다.

## 9.4 Important Interaction Details

- Hover와 Selected 상태를 구분
- 선택된 Annotation과 리뷰 카드의 시각적 연결
- 현재 Canvas 이미지와 현재 History 노드의 명확한 연결
- Preview와 Apply의 구분
- 기존 버전에서 새로운 분기가 생성되었다는 피드백
- 최종 이미지에 활용된 각 속성의 출처 표시
- Empty / Loading / Unsupported / Error 상태 디자인
- Tooltip 및 키보드 접근성 고려
- Reduced Motion 지원

---

# 10. 기술 스택 및 아키텍처

## 10.1 Technical Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- shadcn/ui 및 커스텀 컴포넌트
- Lucide React
- React Flow: @xyflow/react
- Zustand
- Motion 또는 CSS Animation
- SVG Overlay
- LocalStorage
- Git

자동 노드 배치는 복잡성이 필요한 경우 Dagre 또는 간단한 자체 레이아웃 로직을 사용한다.

라이브러리를 불필요하게 추가하지 않는다.

## 10.2 Recommended File Structure

```text
src/
  app/
    page.tsx
    demo/
      chat/page.tsx
      workspace/page.tsx
    layout.tsx
    globals.css

  components/
    demo/
      DemoLauncher.tsx
      DemoMenu.tsx
    workspace/
      WorkspaceLayout.tsx
      WorkspaceHeader.tsx
      ProjectBrief.tsx
      ReferenceDrawer.tsx
      ImageCanvas.tsx
      ImageAnnotations.tsx
      ImageComparison.tsx
      CreativeHistory.tsx
      HistoryNode.tsx
      ExpandedHistory.tsx
      ArtDirectorPanel.tsx
      ReviewCard.tsx
      VisualAlternatives.tsx
      KeepChange.tsx
      ComposeTray.tsx
      FinalReview.tsx
      PromptInput.tsx
    chat/
      ChatInterface.tsx
      ChatMessage.tsx
      ImageAttachment.tsx
    ui/

  data/
    makguksu/
      assets.ts
      reviews.ts
      actions.ts
      scenario.ts

  lib/
    ai/
      types.ts
      provider.ts
      mock-provider.ts
    history/
      layout.ts
    image/
      annotations.ts
    storage.ts

  store/
    workspace-store.ts
    chat-store.ts

  types/
    project.ts
    version.ts
    review.ts

public/
  images/
    makguksu/

PROJECT_SPEC.md
README.md
```

구체적인 프로젝트 구조는 Codex가 구현 난이도에 따라 조정할 수 있다. UI, 데이터, Mock Provider 및 상태 관리의 책임은 명확히 분리한다.

## 10.3 AI Provider Architecture

초기에는 실제 AI API를 연동하지 않는다.

Mock Provider를 기본값으로 사용한다.

```ts
interface AIProvider {
  generate(
    request: GenerationRequest
  ): Promise<GenerationResult>;

  review(
    request: ReviewRequest
  ): Promise<ReviewResult>;

  getAlternatives(
    request: AlternativeRequest
  ): Promise<AlternativeResult>;

  compose(
    request: ComposeRequest
  ): Promise<GenerationResult>;
}
```

Mock Provider는 현재 시나리오의 이미지 매핑과 리뷰 데이터를 반환한다.

추후 여유가 있는 경우 Live Provider로 확장할 수 있다.

실시간 이미지 생성 및 리뷰 연동은 별도의 Next.js Route Handler로 구성할 수 있도록 설계한다. API Key를 브라우저에 노출하지 않는다.

라이브 모드의 실제 구현은 초기 프로젝트 범위에 포함하지 않는다.

---

# 11. 데이터 모델 및 상태 관리

## 11.1 Image Asset

```ts
interface ImageAsset {
  id: string;
  src: string;
  title: string;
  description: string;
  width?: number;
  height?: number;
  kind: "generated" | "product-reference";
  productionParentIds?: string[];
  productionReferenceIds?: string[];
  productionPrompt?: string;
  productionChatModel?: string;
}
```

실험에서 사용된 실제 프롬프트와 이미지 제작 출처를 가능한 범위에서 보존한다.

확인되지 않은 프롬프트나 모델 정보는 임의로 작성하지 않는다.

## 11.2 Image Version

정적 에셋과 사용자 작업 과정에서 생성되는 버전을 구분한다.

```ts
interface ImageVersion {
  id: string;
  assetId: string;
  parentVersionIds: string[];
  referenceAssetIds: string[];
  title: string;
  description: string;
  action: string;
  attributes: {
    texture?: "natural" | "sharp";
    lighting?: "clean" | "warm";
    productReference?: string;
  };
  lockedAttributes: string[];
  status: "active" | "saved" | "rejected";
  createdAt: number;
}
```

같은 이미지 에셋을 여러 번 활용하더라도 각각의 사용자 생성 기록은 별도의 버전 ID를 가질 수 있다.

과거 버전의 이미지나 데이터를 수정하여 덮어쓰지 않는다.

## 11.3 AI Review

```ts
interface AIReview {
  id: string;
  assetId: string;
  category:
    | "menu-accuracy"
    | "visual-realism"
    | "composition"
    | "creative-direction";

  priority:
    | "needs-confirmation"
    | "recommended"
    | "optional";

  title: string;
  description: string;

  annotation?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };

  actions: ReviewAction[];
}
```

Annotation의 좌표는 실제 에셋을 확인한 뒤 수동으로 지정한다.

전체 화면에 고정된 임의의 좌표를 모든 이미지에 공통 적용하지 않는다.

리뷰의 처리 상태는 버전별로 관리한다.

## 11.4 Project Brief

```ts
interface ProjectBrief {
  title: string;
  intendedUse: string;
  desiredStyle: string;
  confirmedMenuDetails: string[];
  excludedIngredients: string[];
  constraints: string[];
  referenceAssetId?: string;
}
```

초기 세부 메뉴 정보는 비어 있어야 한다. 사용자가 확인한 내용을 이후 저장한다.

## 11.5 Compose State

```ts
interface ComposeState {
  productReferenceAssetId?: string;
  textureSourceVersionId?: string;
  lightingSourceVersionId?: string;
  texture?: "natural" | "sharp";
  lighting?: "clean" | "warm";
  keepAttributes: string[];
}
```

## 11.6 Final Asset Mapping

```ts
const finalAssetMap = {
  natural: {
    warm: "F01",
    clean: "F02",
  },
  sharp: {
    clean: "F03",
    warm: "F04",
  },
} as const;
```

실제 상품 레퍼런스 S00, 질감 선택, 조명 선택이 모두 존재할 때 최종 조합 생성이 가능하도록 한다.

## 11.7 Application State

Workspace store에서 다음 상태를 관리한다.

- Project Brief
- 생성된 버전 목록
- 선택된 버전 ID
- Preview 이미지
- 선택된 AI Review
- 리뷰 처리 상태
- Art Director Panel Mode
- Compose State
- Reference State
- Comparison State
- 생성 진행 상태
- Undo 관련 상태

Chat Mode와 Workspace Mode는 서로 독립적인 프로젝트 상태를 사용한다.

두 모드는 정적 이미지 에셋 데이터만 공유한다.

LocalStorage에는 프로젝트 상태 및 선택 정보를 저장한다. 이미지 바이너리를 중복 저장하지 않는다.

Reset Demo는 모든 사용자 생성 기록과 선택을 초기화한다.

---

# 12. Mock Transition Rules

초기 시나리오는 다음 전환 조건을 사용한다.

| Current | Action | Result |
|---|---|---|
| Empty | Initial generate | G01 |
| G01 | Confirm menu + fix framing | G02 |
| G02 | Professional style | G03 |
| G03 | Remove background objects | G04 |
| G04 | Generic realism request | R01/R02 |
| G04 | Explore natural texture | T01 |
| G04 | Explore sharp texture | T02 |
| G04 | Explore clean lighting | L01 |
| G04 | Explore warm lighting | L02 |
| Texture + Lighting + S00 | Compose | F01~F04 |

T01~T02와 L01~L02는 독립적인 탐색 결과이다.

현재 T01을 보고 있다고 해서 L02를 곧바로 T01의 수정 결과로 반환하면 안 된다. 해당 에셋은 G04를 기준으로 탐색한 조명 대안이므로 다음 중 하나로 처리한다.

- G04를 기준으로 새로운 조명 분기를 탐색한다.
- 조명 대안을 Compose Tray의 Reference로 추가한다.
- 질감과 조명 조건을 모두 선택한 경우 최종 조합 절차로 이동한다.

실제 이미지에 나타나지 않는 수정 사항을 임의로 표시하지 않는다.

---

# 13. 구현 우선순위

## P0 — Must Have

- 3단 메인 워크스페이스
- 실제 이미지 에셋을 이용한 초기 생성
- Project Brief 및 메뉴 조건 업데이트
- AI Art Director의 버전별 리뷰
- 이미지 영역별 Annotation
- 질감 및 조명 대안 비교
- 이전 버전 선택
- 자동 생성되는 이미지 버전 History
- 실제 상품 사진 S00 추가
- Compose Tray
- 4가지 최종 결과 조합
- 최초 / 실제 / 최종 이미지 비교
- 이미지 다운로드
- AS-IS Chat Mode의 대표 흐름
- Reset Demo

## P1 — Should Have

- Drag & Drop 기반 레퍼런스 추가
- 여러 노드의 동시 비교
- 확장형 History Canvas
- 미채택 버전 관리
- Keep & Change 세부 조작
- Undo
- LocalStorage 기반 작업 복원
- 인터랙션 애니메이션
- 간단한 이벤트 로그

## P2 — Optional

- 추가적인 자유 텍스트 입력 매핑
- 실제 멀티모달 LLM 리뷰 API 연결
- 실제 이미지 생성 및 편집 API 연결
- 공개 URL 배포

## Out of Scope

- 로그인
- 회원가입
- 결제
- 사용자 관리
- 클라우드 데이터베이스
- 실제 다중 프로젝트 서비스
- 영상 생성
- 월드 모델
- 모바일 앱
- 다수의 이미지 생성 모델을 연결하는 전문 파이프라인
- 임의의 모든 이미지와 프롬프트를 처리하는 범용 생성 기능

---

# 14. 사용성 테스트 및 비교 시연

## 14.1 비교 조건

AS-IS와 TO-BE에서 동일한 이미지와 제작 목표를 사용한다.

최종 이미지 품질 차이를 AI 모델 성능의 비교 결과로 해석하지 않는다.

사용자가 이미지 문제를 이해하고 수정하며 이전 결과를 재사용하는 경험의 차이에 집중한다.

## 14.2 Test Tasks

Task 1:

식당 메뉴판에 사용할 비빔막국수 사진을 생성하고 실제 메뉴 조건을 반영한다.

Task 2:

음식의 부자연스러운 질감을 개선한다.

Task 3:

이전 결과물에서 마음에 드는 조명을 찾아 새로운 이미지에 활용한다.

Task 4:

실제 음식 사진을 참고하여 최종 메뉴 사진을 완성한다.

## 14.3 Observation Points

- 사용자가 수정 방향을 찾을 수 있는가?
- AI 리뷰의 내용을 이해하는가?
- 어떤 영역을 수정하는지 예측할 수 있는가?
- 이전 이미지로 쉽게 돌아갈 수 있는가?
- 서로 다른 이미지의 특정 속성을 선택하고 조합할 수 있는가?
- 실제 상품의 특징과 미적 스타일을 구분하여 이해하는가?
- 어느 방식으로 작업을 계속하고 싶어 하는가?

주변인을 대상으로 한 소규모 체험을 진행한다. 통계적 유효성을 확보하는 대규모 실험이 목적은 아니다.

참여자의 행동과 정성적 의견을 기록하여 디자인 개선 및 발표 영상에 활용한다.

---

# 15. Acceptance Criteria

최소 완성 기준은 다음과 같다.

- 최초 생성부터 최종 이미지 다운로드까지 하나의 연속적인 사용자 흐름이 동작한다.
- 모든 핵심 버튼과 선택 상태가 실제로 작동한다.
- AI 리뷰와 현재 이미지의 Annotation이 올바르게 연결된다.
- 과거 노드 선택 시 이미지와 관련 리뷰가 함께 바뀐다.
- 과거 버전을 수정해도 기존 기록이 유지된다.
- 질감과 조명 탐색이 독립적으로 분기된다.
- 실제 메뉴 사진이 적절한 시점에 Reference로 추가된다.
- T01/T02 × L01/L02의 네 가지 조합이 정확한 에셋으로 연결된다.
- 이전 버전 및 실제 상품 사진과 최종 이미지를 비교할 수 있다.
- 지원되지 않는 수정 요청에 임의의 생성 결과를 반환하지 않는다.
- Chat Mode와 Workspace Mode의 상태가 서로 섞이지 않는다.
- Reset을 통해 동일한 시연을 여러 번 반복할 수 있다.
- 외부 API Key 및 인터넷 연결 없이 핵심 시연이 가능하다.
- 주요 데스크톱 해상도에서 화면 요소가 잘리지 않는다.
- TypeScript 오류와 치명적인 실행 오류가 없다.

테스트해야 할 대표 경로:

1. G01 → G02 → G03 → G04 → T01 + L02 + S00 → F01
2. T01 + L01 + S00 → F02
3. T02 + L01 + S00 → F03
4. T02 + L02 + S00 → F04
5. 이전 버전 선택 및 새로운 분기 생성
6. 실제 사진이 없는 상태에서 최종 조합 요청
7. 지원되지 않는 입력 처리
8. Chat/Workspace 전환 및 Reset
9. 최종 이미지 다운로드
10. 브라우저 새로고침 후 상태 복원 또는 안전한 초기화

---

# 16. 개발 지침

이 프로젝트에서 가장 중요한 것은 새로운 UX/UI의 설득력이다.

기술 구현이 복잡하다는 이유로 핵심 인터랙션을 단순한 채팅이나 순차적인 페이지 이동으로 대체하지 않는다.

다만 실제 AI 모델의 처리, 사용자 인증, 데이터베이스와 같이 프로젝트의 디자인 가치를 직접 보여주지 않는 기능에 시간을 과도하게 투자하지 않는다.

사전 제작된 이미지를 활용하되 다음 사항은 실제로 동작해야 한다.

- 이미지 선택
- 영역 선택
- 리뷰 선택
- 시각적 대안 탐색
- 상태 전환
- 이전 버전 탐색
- 히스토리 분기
- 속성 선택 및 조합
- 결과 이미지 반환
- 이미지 다운로드

프로토타입은 AI 응답을 시뮬레이션한다. 실제 AI가 실시간으로 분석하거나 생성한 것처럼 연구 결과를 주장하지 않는다.

사용자에게는 몰입감 있는 제품 경험을 제공하되 Demo Launcher 및 README에 사전 제작된 이미지와 응답을 활용한 프로토타입임을 명확히 표시한다.

---

# 17. Codex의 최초 작업

우선 현재 작업 폴더를 확인한다.

기존 프로젝트가 있다면 이를 삭제하거나 덮어쓰지 말고 구조와 의존성을 검토한다.

1. PROJECT_SPEC.md를 읽고 프로젝트 목적 및 구현 범위를 파악한다.
2. 제공된 15개의 이미지 에셋과 파일명을 확인한다.
3. 실제 파일이 없는 경우 필요한 에셋 목록을 명확히 안내한다.
4. 이미지별 실제 콘텐츠와 생성 관계를 확인한다.
5. 핵심 UI 컴포넌트 구조와 상태 관리 방식을 설계한다.
6. 기술 스택과 개발 계획을 짧게 정리한다.
7. 프로젝트를 초기화하거나 기존 프로젝트를 확장한다.
8. 메인 워크스페이스의 디자인과 데이터 모델을 먼저 구현한다.
9. Mock Provider 및 이미지별 리뷰와 Annotation을 연결한다.
10. 핵심 사용자 플로우와 4가지 결과 조합을 구현한다.
11. AS-IS Chat Mode를 구현한다.
12. 실제 브라우저에서 핵심 흐름을 반복 확인한다.
13. 오류와 디자인 문제를 수정하고 README를 작성한다.

전체 개발 과정에서 시연 가능성과 핵심 인터랙션의 완성도를 우선한다.

막히는 기능이 있다면 프로젝트 전체를 중단하지 말고 핵심 UX를 유지할 수 있는 단순한 구현 대안을 선택하고 그 이유를 기록한다.

최종적으로 로컬에서 안정적으로 실행할 수 있는 고충실도 웹 프로토타입을 제공한다.