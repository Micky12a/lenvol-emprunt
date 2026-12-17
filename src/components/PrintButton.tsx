"use client";
export default function PrintButton() {
  return <button type="button" className="btn btn-red" onClick={() => window.print()}>Imprimer</button>;
}
