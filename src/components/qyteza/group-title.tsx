/** "Pikturë 10–12 vjeç" for a large title: a narrow screen may break it between words, never inside the ages. */
export function GroupTitle({ text }: { text: string }) {
  const ages = text.search(/\d/);
  if (ages < 0) return text;
  return (
    <>
      {text.slice(0, ages)}
      <span className="whitespace-nowrap">{text.slice(ages)}</span>
    </>
  );
}
