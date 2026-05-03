import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import BlogPostForm from '@/components/admin/BlogPostForm'

export default async function EditBlogPostPage({ params }: { params: { id: string } }) {
  const { data: post } = await supabase.from('BlogPost').select('*').eq('id', params.id).single()
  if (!post) notFound()

  return (
    <BlogPostForm
      mode="edit"
      initialData={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt || '',
        content: post.content || '',
        coverImage: post.coverImage || '',
        category: post.category,
        status: post.status,
        authorName: post.authorName,
      }}
    />
  )
}
