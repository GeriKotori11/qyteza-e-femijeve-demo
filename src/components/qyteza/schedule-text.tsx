/** "E hënë dhe e enjte, 16:00–17:30" without a line break inside the hours. */
export function ScheduleText({ text }: { text: string }) {
  const hoursAt = text.lastIndexOf(" ") + 1;

  return (
    <>
      {text.slice(0, hoursAt)}
      <span className="whitespace-nowrap">{text.slice(hoursAt)}</span>
    </>
  );
}
