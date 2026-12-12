// "Good Morning" / "Good Afternoon" / "Good Evening" based on the local time.
export function getGreeting(date = new Date()) {
  const h = date.getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}
