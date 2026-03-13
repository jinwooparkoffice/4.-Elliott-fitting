

## 🚀 빠른 시작
# 의존성 설치 (처음 한 번만)
pnpm install
python3 -m pip install -r requirements.txt
pip install -r requirements.txt

# 백엔드와 프론트엔드 자동 실행
# Windows
pnpm run dev:all

# macOS
pnpm run dev:all:mac
```

### 필수 요구사항

- Python 3.7 이상
- Node.js 18 이상 (웹 인터페이스 사용 시)
- pnpm (웹 인터페이스 사용 시)

### Python 의존성 설치

```bash
python3 -m pip install -r requirements.txt
```

Windows에서 `python3` 명령이 없다면 아래 명령을 사용하세요.

```bash
python -m pip install -r requirements.txt
```

### Node.js 의존성 설치 (웹 인터페이스)

```bash
pnpm install
```

또는

```bash
npm install -g pnpm
pnpm install
```

## 💻 사용 방법

### 1. 웹 인터페이스

**시작하기:**

```bash
# Windows
pnpm run dev:all

# macOS
pnpm run dev:all:mac
```

**사용 절차:**

1. 브라우저에서 http://localhost:3000 접속
2. 데이터 파일 업로드 (.txt, .dat, .csv)
3. Baseline Fit Mode 선택 (0=없음, 1=선형, 2=Rayleigh scattering)
4. "파일 업로드 및 미리보기" 클릭
5. 그래프에서 클릭하여 baseline과 피팅 범위 선택
   - fitmode=0: 2개 점 (피팅 범위)
   - fitmode=1 또는 2: 3개 점 (baseline 범위 2개 + 피팅 범위 1개)
6. "분석 시작" 클릭
7. 결과 확인 및 파일 다운로드

### 2. Python 코드에서 직접 사용

```python
from fitter import FSumFitter

# Fitter 생성
fitter = FSumFitter(deltaE=0.2, NS=20, fitmode=2)

# 파일 분석
results = fitter.process_file('data.txt', baseline_select=True)

# 결과 저장
fitter.save_results(results, output_dir='.')

# 그래프 생성
fitter.plot_results(results, save_path='results.pdf')
```


## 📄 파일 형식

입력 파일은 공백 또는 탭으로 구분된 텍스트 파일이어야 합니다:

- **첫 번째 열**: 파장 (nm)
- **두 번째 열 이후**: 흡수 데이터 (여러 데이터셋 가능)

### 예시 파일 형식

```
620.0    0.001    0.002    0.001
590.0    0.005    0.008    0.006
563.6    0.015    0.020    0.018
538.9    0.035    0.045    0.040
...
```

- 첫 번째 열: 파장 값 (nm 단위)
- 두 번째 열: 첫 번째 데이터셋의 흡수 데이터
- 세 번째 열: 두 번째 데이터셋의 흡수 데이터
- ...

## 📊 출력 파일

각 데이터셋에 대해 다음 파일들이 생성됩니다:

- **`*_Results.csv`**: 피팅 파라미터 및 결과 데이터
  - 파라미터: Eg, Eb_Rydberg, Eb_GroundState, Gamma, ucvsq, mhcnp, q, Deff, R²
  - 데이터: Wavelength, Raw Data, Baseline, Fitted Exciton, Fitted Band, Fitted Result
- **`*.pdf`**: 피팅 결과 그래프
  - Raw data (검은색 점)
  - Baseline (회색 점선)
  - Fitted Exciton (파란색 실선)
  - Fitted Band (빨간색 실선)
  - Fitted Result Total (초록색 굵은 실선)

## 🔬 물리적 파라미터

### 피팅 파라미터

1. **Eg (Band Gap Energy)**: 전도대와 가전자대 사이의 에너지 차이 (eV)

2. **Eb (Exciton Binding Energy)**: 
   - **Eb_Rydberg**: 코드에서 직접 피팅되는 파라미터 (Rydberg 상수, eV 또는 meV)
   - **Eb_GroundState**: 실제 n=1 exciton binding energy
     ```
     Eb_GS = Eb_Rydberg / (1-q)²
     ```

3. **Gamma (Linewidth)**: 스펙트럼 선폭 (eV 또는 meV)
   - 작은 Gamma: 날카로운 피크, 높은 결정성
   - 큰 Gamma: 넓은 피크, 불순물/온도 효과

4. **ucvsq**: Transition dipole moment squared (전이 쌍극자 모멘트의 제곱)

5. **mhcnp**: Mass parameter (유효 질량 관련 파라미터)

6. **q (Fractional Dimension)**: 양자 구속 파라미터
   - q = 0: Bulk (3차원)
   - q = 0.5-0.6: Quasi-2D (양자우물)
   - q = 1.5: Strong Quantum Dot

**Effective Dimension**: Deff = 3 - 2q

### 피팅 품질

- **R² > 0.99**: 매우 좋은 피팅
- **R² > 0.95**: 좋은 피팅
- **R² < 0.90**: 피팅 개선 필요 (baseline 선택, 범위 조정 등)
