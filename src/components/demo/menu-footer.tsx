import { Settings, UserRound } from "lucide-react";
import "./menu-footer.css";

export function MenuFooter() {
  return <footer className="demo-menu-footer">
    <button type="button" disabled aria-label="계정"><UserRound size={20} /></button>
    <button type="button" disabled aria-label="설정"><Settings size={20} /></button>
  </footer>;
}
