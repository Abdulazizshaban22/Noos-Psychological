
export default function Home(){
  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>NUS v6.2 — XR + SER + Health</h1>
      <ul>
        <li><a href="/xr/beach">XR: Beach Scene</a></li>
        <li><a href="/xr/room">XR: Calm Room</a></li>
        <li><a href="/xr/breathe">2D Breathe</a></li>
        <li><a href="/demo-safety">Safety ML Demo</a></li>
        <li><a href="/assessments/who5">WHO-5</a></li>
        <li><a href="/assessments/phq9">PHQ-9</a></li>
        <li><a href="/assessments/gad7">GAD-7</a></li>
      </ul>
    </main>
  );
}
