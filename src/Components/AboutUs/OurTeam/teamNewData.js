// Read-only reuse of the original Team page's Contentful entries. No new model.
export async function loadTeamMembers(client) {
  const members = [];
  let total = Infinity;
  while (members.length < total) {
    const page = await client.getEntries({
      content_type: 'managementTeam', order: 'fields.index', limit: 100, skip: members.length,
    });
    total = page.total;
    if (!Array.isArray(page.items) || !Number.isInteger(total) || total < 0
      || (!page.items.length && members.length < total)) throw new Error('Incomplete team response');
    members.push(...page.items);
  }
  if (new Set(members.map((member) => member.sys?.id)).size !== members.length) {
    throw new Error('Duplicate team response');
  }
  return members;
}

export function getTeamCard(member) {
  const fields = member.fields || {};
  const source = fields.memberImage?.fields?.file?.url;
  const image = typeof source === 'string' && /^(https?:\/\/|\/\/)/i.test(source)
    ? (source.startsWith('//') ? `https:${source}` : source) : null;
  return {
    name: typeof fields.name === 'string' && fields.name.trim() ? fields.name.trim() : 'Team member',
    designation: typeof fields.designation === 'string' ? fields.designation.trim() : '',
    image,
  };
}
