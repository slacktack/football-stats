import Link from "next/link";
import { Brand } from "./brand";
import { SearchDialog } from "./search-dialog";
import { ThemeToggle } from "./theme-toggle";
import { SfxToggle } from "./sfx";
import { CollapseButton } from "./rail-ui";

export function SiteHeader() {
  return (
    <header className="masthead">
      <div className="brand-wrap">
        <Brand />
        <CollapseButton />
      </div>
      <div className="mast-tools shell">
        <SearchDialog />
        <Link href="/?filter=live" prefetch={false} className="live-link">
          <i />
          Live scores
        </Link>
        <div className="controls">
          <SfxToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
