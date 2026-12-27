import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown } from "@fortawesome/free-solid-svg-icons";
import { caret, caret_motion } from "@/components/general/styles";

type CaretProps = {
  size: string;
  animate?: boolean;
  className?: string;
};

export default function Caret({ size, animate = true, className = "" }: CaretProps) {
  return <FontAwesomeIcon icon={faCaretDown} className={`${caret} ${size} ${animate ? caret_motion : ""} ${className}`} />;
}
