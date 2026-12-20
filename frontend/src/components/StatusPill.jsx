import { pillClass } from "../utils";

export default function StatusPill({ status, label }) {
  return <span className={`status-pill ${pillClass(status)}`}>{label}</span>;
}
