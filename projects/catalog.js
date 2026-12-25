// 프로젝트별 파일은 이 순서와 무관하게 자기 ID의 데이터만 등록합니다.
const P = Object.create(null);
const ALL = ['docai','mapi','tripick','stepnav','speakup','simbly','aquadex','syne','eaai'];
// 홈 슬라이드에 이 순서로 보여 줄 대표작입니다.
const FEATURED = ['docai','mapi','tripick'];
const PC={docai:['#DBF2F2','#1E2F2E'],eaai:['#DBE2F2','#1E232F'],tripick:['#E6F2DB','#262F1E'],jon:['#E0EAF5','#1D2734'],gsb:['#F3E3E6','#33242A'],
  speakup:['#F2DBE1','#2F1E22'],tosstalk:['#F5ECCB','#332E1C'],haenggan:['#E3E9DA','#262E22'],
  vine:['#D9ECE8','#1D2E2B'],prism:['#E2E5F5','#222638'],spark:['#F6E0D6','#36261F'],syne:['#E4E6E9','#212327'],aquadex:['#CFE9E6','#1C2C2A'],simbly:['#F2EEDB','#2F2B1E'],mapi:['#E4D9F2','#251E2F'],stepnav:['#DBF2E5','#1E2F25']};
const pcs=k=>`--cl:${PC[k][0]};--cd:${PC[k][1]}`;
