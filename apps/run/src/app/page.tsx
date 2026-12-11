import { StoryBody } from "@/src/components/story/story-body"
import { STORY_JSON } from "@/src/components/story/story-data"
import { StoryScripts } from "@/src/components/story/story-scripts"

/**
 * The run story. The markup uses the ui Card and Button; the JSON blocks are
 * read by id, and StoryScripts starts GSAP, the charts and the 3D stage
 * (public/story) after hydration.
 */
export default function Page() {
  return (
    <>
      <StoryBody />
      {Object.entries(STORY_JSON).map(([id, json]) => (
        <script
          key={id}
          id={id}
          type="application/json"
          dangerouslySetInnerHTML={{ __html: json }}
        />
      ))}
      <StoryScripts />
    </>
  )
}
