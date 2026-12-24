'use client'

import { Button } from '@/components/ui/button'
import { TextInput } from '@/components/ui/text-input'
import { track } from '@/lib/analytics'
import styles from './article-signup.module.scss'

// "Get my next article": Stephan's Kit list (form "Get my next article",
// 10379500), the same list the simorkadesigns.com footer signs people up to.
// A plain form posting straight to Kit, so it needs no API route and works
// with scripts off. It opens Kit's confirmation page in a new tab so the
// visitor keeps their place; Kit then emails them to confirm (double opt-in).
const KIT_FORM_ACTION = 'https://app.kit.com/forms/10379500/subscriptions'

export function ArticleSignup() {
  return (
    <form
      className={styles.signup}
      action={KIT_FORM_ACTION}
      method="post"
      target="_blank"
      aria-labelledby="article-signup-title"
      onSubmit={() => track('newsletter_signup_submitted', { placement: 'footer' })}
    >
      <h2 id="article-signup-title" className={styles.title}>
        Get my next article
      </h2>
      <p className={styles.lede}>
        Notes from building Graphite and other design systems. One email when a new piece is out.
      </p>
      <div className={styles.row}>
        <TextInput
          label="Email address"
          hideLabel
          type="email"
          name="email_address"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
        <Button type="submit" variant="primary">
          Subscribe
        </Button>
      </div>
    </form>
  )
}
