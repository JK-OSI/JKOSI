import Avatar from './Avatar'
import Card from './Card'
import Icon from './Icon'
import { cx } from './cx'
import { roleOf, type Member } from '@/lib/members'

export default function MemberCard({ member }: { member: Member }) {
  const { tag, text } = roleOf(member.bio)
  const displayName = member.fullName || (member.githubUsername ? `@${member.githubUsername}` : 'Community Member')
  const showGithub = member.githubUsername && !member.githubUsername.startsWith('user-')
  return (
    <Card className="flex h-full flex-col p-6">
      <div className="flex items-start gap-3.5">
        <Avatar
          name={displayName}
          src={member.avatarUrl || (showGithub ? `https://github.com/${member.githubUsername}.png?size=96` : null)}
          size={48}
        />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-[17px] font-semibold text-fg">{displayName}</h3>
          <span
            className={cx(
              "mt-1.5 inline-block rounded-[5px] border px-1.5 py-0.5 font-mono text-[10px]",
              tag === "MENTOR" && "border-[#4a2a17] bg-accent-deep text-accent-soft",
              tag === "VOLUNTEER" && "border-[#1f3a2a] text-[#9fe3b8]",
              tag === "MEMBER" && "border-line-strong text-muted",
            )}
          >
            {tag}
          </span>
        </div>
      </div>
      {text && <p className="mt-4 line-clamp-3 text-sm leading-relaxed break-words text-muted">{text}</p>}
      <div className="mt-auto flex items-center justify-between gap-3 pt-5 font-mono text-xs text-dim">
        <span className="truncate">{member.location || "JKOSI Ecosystem"}</span>
        {showGithub && (
          <a
            href={`https://github.com/${member.githubUsername}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-muted transition-colors hover:text-accent"
          >
            @{member.githubUsername} <Icon name="external" />
          </a>
        )}
      </div>
    </Card>
  )
}
