import check from "@material-design-icons/svg/outlined/check.svg?raw";
import download from "@material-design-icons/svg/outlined/download.svg?raw";
import close from "@material-design-icons/svg/outlined/close.svg?raw";
import copy from "@material-design-icons/svg/outlined/content_copy.svg?raw";
import language from "@material-design-icons/svg/outlined/language.svg?raw";
import more from "@material-design-icons/svg/outlined/expand_more.svg?raw";
import menu from "@material-design-icons/svg/outlined/menu.svg?raw";
import open from "@material-design-icons/svg/outlined/open_in_new.svg?raw";
import person from "@material-design-icons/svg/outlined/person.svg?raw";
import stop from "@material-design-icons/svg/outlined/stop.svg?raw";
import mail from "@material-design-icons/svg/outlined/mail.svg?raw";
import pause from "@material-design-icons/svg/outlined/pause.svg?raw";
import play from "@material-design-icons/svg/outlined/play_arrow.svg?raw";
import round from "@material-design-icons/svg/outlined/360.svg?raw";
import search from "@material-design-icons/svg/outlined/search.svg?raw";
import place from "@material-design-icons/svg/outlined/vertical_align_bottom.svg?raw";

/** Material Icons, drawn inline: only the ones in use reach the visitor. */
const icons = { check, close, copy, download, language, mail, menu, more, open, pause, person, play, place, round, search, stop };

export function Icon({ name }: { name: keyof typeof icons }) {
  return <span className="icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icons[name] }} />;
}
