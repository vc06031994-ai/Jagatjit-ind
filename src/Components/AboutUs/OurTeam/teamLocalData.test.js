import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { localTeamMembers, localCorporateMembers } from './teamLocalData.js';

test('six local profiles use the supplied filenames, names and designations', () => {
  assert.deepEqual(localTeamMembers.map(({name, designation}) => [name, designation]), [
    ['RAVI MANCHANDA', 'Managing Director'],
    ['DEVENDER GULIA', 'Director Sales'],
    ['ROOPAK CHATURVEDI', 'Chief Executive Officer'],
    ['PARSHANT GIARE', 'Chief of Commodity & Manufacturing Officer'],
    ['EITI SINGHAL', 'Chief Marketing Officer'],
    ['ABHISHEK KUMAR SINGH', 'Chief Information Officer'],
  ]);
  for (const member of localTeamMembers) {
    assert.equal(member.image, `/images/team-local/${member.name.toLowerCase().replaceAll(' ', '-')}.webp`);
    assert.ok(existsSync(new URL(`../../../../public${member.image}`, import.meta.url)), member.image);
  }
  assert.equal(new Set(localTeamMembers.map(({id})=>id)).size, 6);
});

test('local route has no Contentful calls or navigation links', () => {
  const component = readFileSync(new URL('./TeamLocal.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(component, /import.*(?:contentful|TeamNew['"]|teamNewData)|getEntries|fetch\(|axios/);
  for (const file of ['Navbar.jsx', 'MobileNav.jsx']) {
    const navigation = readFileSync(new URL(`../../Navbar/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(navigation, /team-local/);
  }
  const app = readFileSync(new URL('../../../App.jsx', import.meta.url), 'utf8');
  assert.match(app, /path="\/aboutus\/ourteam\/team-local" element=\{<TeamLocal \/>\}/);
});

test('Corporate Members matches the supplied screenshot without CMS records', () => {
  assert.deepEqual(localCorporateMembers.map(({ name, designation, experience, time, contactMail }) =>
    [name, designation, experience, time, contactMail]), [
    ['AJEET SINGH', 'Associate Director - Institutional Sales', '21+', '5+', 'ajeetsingh@jagatjit.com'],
    ['PRINCE GARG', 'Executive Vice President - International Business', '22+', '5+', 'princegarg@jagatjit.com'],
  ]);
});
