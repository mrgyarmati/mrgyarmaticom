import { formatDate } from '@/lib/content'
import { getComments } from '@/lib/queries'

import { CommentForm } from './CommentForm'

/** Approved comments (rendered as plain text) plus the form. Rendered statically with the post. */
export async function Comments({ postId }: { postId: number }) {
  const comments = await getComments(postId)

  return (
    <section className="wrap pb-16 md:pb-20" aria-labelledby="comments-heading">
      <div className="mx-auto max-w-[780px] border-t border-line pt-10">
        <h2 id="comments-heading" className="h-card">
          {comments.length === 0
            ? 'Comments'
            : `${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`}
        </h2>

        {comments.length > 0 && (
          <ol className="mt-6 space-y-4">
            {comments.map((comment) => (
              <li key={comment.id} className="rounded-xl border border-line bg-card px-5 py-4">
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-sans text-[15px] font-semibold text-ink">{comment.name}</span>
                  <time dateTime={comment.createdAt} className="meta">
                    {formatDate(comment.createdAt)}
                  </time>
                </p>
                <p className="small-copy mt-2 break-words whitespace-pre-line !text-body">
                  {comment.body}
                </p>
              </li>
            ))}
          </ol>
        )}

        <CommentForm postId={postId} />
      </div>
    </section>
  )
}
