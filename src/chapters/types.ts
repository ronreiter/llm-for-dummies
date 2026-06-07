export interface ChapterProps {
  /** Jump to a chapter by its index in the registry (0 = intro). */
  goto: (index: number) => void
}
