import { Switch, Route } from "wouter";

function Placeholder() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "system-ui, sans-serif" }}>
      <h1>Site is being rebuilt</h1>
    </main>
  );
}

export default function App() {
  return (
    <Switch>
      <Route path="/" component={Placeholder} />
    </Switch>
  );
}
