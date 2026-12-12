import MemberDirectory from '@/components/admin/MemberDirectory'

const statuses = [
  { value: 'pending', label: 'Waiting for approval' },
  { value: 'rejected', label: 'Rejected' },
]

export default function MembershipRequests() {
  return (
    <MemberDirectory
      title="Membership requests"
      description="People who applied through the Register page. Check their details and photo, then approve or reject. They can only log in after you approve."
      statuses={statuses}
      emptyTitle="No membership requests yet"
      emptyText="When someone applies through the Register page, their request shows up here."
    />
  )
}
