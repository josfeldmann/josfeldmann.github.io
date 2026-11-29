import type { Metadata } from "next";
import { pageMetadata } from "@/app/components/data/PageMetadata";
import { Monster } from '../../components/data/Monster';
import monsters from '../../../../public/data/monsters.json';
import { notFound } from 'next/navigation';
import { MonsterDatabase } from '@/app/components/data/MonsterDatabase';
import Script from 'next/script'
import React from 'react';

import { log } from 'console';
import NavBar from '@/app/components/ui/navbar';
import MonsterGrid from '@/app/components/ui/MonsterGrid';
import { Breadcrumbs } from '@/app/components/ui/BreadCrumbs';
export type MonsterDictionary = Record<string, Monster>;


export async function generateStaticParams() {
  const mList = MonsterDatabase.getInstance().getAbilityKeys();

  return mList.map(monster  => ({
    id: monster,
  }));
  

}

export async function generateMetadata(
  { params }: { params: { id: string } }
): Promise<Metadata> {
  const x = MonsterDatabase.getInstance().getAbility(params.id);
  if (!x) {
    return { title: "Ability Not Found | Novamon" };
  }
  return pageMetadata(
    `${x.name} - Ability`,
    `/abilities/${x.key}.html`,
    `The ${x.name} ability in Novamon and every Novamon that can have it.`
  );
}

// ✅ Your page component
export default function AbilityPage({ params }: { params: { id: string } }) {

  

  const db = MonsterDatabase.getInstance();;
  
  

  const ability = db.getAbility(params.id);

  const m = db.getAllMonstersWithAbility(ability);

  if (!ability) {
    notFound();
  }

  return (
  <div>
    <Breadcrumbs
                  items={[
                    {
                      label: "Home",
                      href: "/",
                    },
                    {
                      label: "Abilities",
                      href: "/abilities.html",
                    },
                    {
                      label: ability.name,
                      href: `/abilities/${ability.key}.html`,
                    },
                  ]}
                />
      <h1>{ability.key}</h1>
      
      <p>{ability.description}</p>

      <MonsterGrid monsters={m} />
  </div>
  );
}