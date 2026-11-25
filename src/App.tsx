import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Switch, Route } from "wouter";
import Home from "@/pages/site/Home";
import NotFound from "@/pages/site/NotFound";
import Project from "@/pages/site/Project";

const queryClient = new QueryClient();

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/projects/:slug" component={Project} />
        <Route><NotFound /></Route>
      </Switch>
    </QueryClientProvider>
  );
}
