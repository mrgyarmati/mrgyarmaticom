import type { Locale } from '@/i18n/config'

import { getDictionary } from '@/i18n/dictionaries'
import { formatDate } from '@/lib/content'
import { getComments } from '@/lib/queries'

import { CommentForm } from './CommentForm'
import { CommentText } from './CommentText'

/** Approved comments (a safe Markdown subset, see CommentText) plus the form. Rendered statically with the post. */
export async function Comments({ postId, locale }: { postId: number; locale: Locale }) {
  const dict = getDictionary(locale).comments
  const comments = await getComments(postId)

  return (
    <section className="wrap pb-16 md:pb-20" aria-labelledby="comments-heading">
      <div className="mx-auto max-w-[780px] border-t border-line pt-10">
        <h2 id="comments-heading" className="h-card">
          {comments.length === 0 ? dict.heading : dict.count(comments.length)}
        </h2>

        {comments.length > 0 && (
          <ol className="mt-6 space-y-4">
            {comments.map((comment) => (
              <li key={comment.id} className="rounded-xl border border-line bg-card px-5 py-4">
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-sans text-[15px] font-semibold text-ink">
                    {comment.name}
                  </span>
                  <time dateTime={comment.createdAt} className="meta">
                    {formatDate(locale, comment.createdAt)}
                  </time>
                </p>
                <div className="small-copy mt-2 !text-body">
                  <CommentText source={comment.body} />
                </div>
              </li>
            ))}
          </ol>
        )}

        <CommentForm postId={postId} />
      </div>
    </section>
  )
}
