import countries from '../data/gulfCountries.json';
const project = ([lon, lat]: number[]) => [(lon - 46) * 20, (33 - lat) * 20];
const labels: [string, number, number][] = [
  ['ایران', 54, 30.4], ['عراق', 47.6, 32.1], ['کویت', 47.6, 29.5],
  ['عربستان سعودی', 48.8, 25.2], ['بحرین', 49.5, 26.5], ['قطر', 51.6, 24.7],
  ['امارات', 54.8, 23.8], ['عمان', 59.2, 24], ['تنگهٔ هرمز', 58, 27.1],
];
export default function GulfMap() {
  return <aside className="gulf-map" aria-label="نقشهٔ مرجع کشورهای پیرامون خلیج فارس"><strong>کشورهای پیرامون خلیج فارس</strong>
    <svg viewBox="0 0 360 220" role="img" aria-label="ایران، عراق، کویت، عربستان سعودی، بحرین، قطر، امارات و عمان">
      <rect width="360" height="220" fill="#173744"/>
      {countries.map(country => {
        const polygons = country.geometry.type === 'Polygon' ? [country.geometry.coordinates] : country.geometry.coordinates;
        return <g key={country.code}>{(polygons as number[][][][]).map((polygon, i) => <path key={i} d={polygon.map(ring => ring.map((point, j) => `${j ? 'L' : 'M'}${project(point).join(',')}`).join(' ') + ' Z').join(' ')} fill={country.code === 'IRN' ? '#6a7569' : '#827e6d'} stroke="#b9b29b" strokeWidth=".7"/>)}</g>;
      })}
      <circle cx={project([50.55,26.05])[0]} cy={project([50.55,26.05])[1]} r="1.8" fill="#ebdbc3"/>
      <circle cx={project([56.25,26.57])[0]} cy={project([56.25,26.57])[1]} r="3" fill="#e6b96b"/>
      {labels.map(([name,lon,lat]) => { const [x,y]=project([lon,lat]); return <text key={name} x={x} y={y} textAnchor="middle" fill="#f3eee0" stroke="#17252a" strokeWidth="2.5" paintOrder="stroke" fontSize="9" fontFamily="Tahoma">{name}</text>; })}
      <text x="157" y="116" textAnchor="middle" fill="#d9f1ef" fontSize="12" fontFamily="Tahoma">خلیج فارس</text>
    </svg><small>مرزهای تعمیم‌یافته؛ نقشهٔ راهبری نیست</small></aside>;
}
