export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-card">
      <div className="px-6 py-4 md:py-6">
        <p className="text-center text-sm text-muted-foreground">
          All rights reserved © {currentYear} made by sharadpawarsaini
        </p>
      </div>
    </footer>
  )
}
