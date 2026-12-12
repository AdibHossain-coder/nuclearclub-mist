import MemberDirectory from '@/components/admin/MemberDirectory'

const statuses = [
  { value: 'approved', label: 'Members' },
  { value: 'suspended', label: 'Suspended' },
]

export default function Members() {
  return (
    <MemberDirectory
      title="Members"
      description="Approved members. Edit their details, suspend access, or delete an account. Admins are managed under Admins."
      statuses={statuses}
      emptyTitle="No approved members yet"
      emptyText="Approve a membership request and the person appears here."
    />
  )
}
