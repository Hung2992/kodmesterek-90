
import React from 'react';
import { Brain, Code, Shield, Leaf, LineChart, Database } from "lucide-react";
import { SkillCategory, MemberTraining } from "../types/expertise";

export const skillCategories: SkillCategory[] = [
  {
    id: 'security',
    name: 'Kiberbiztonság',
    icon: <Shield className="h-5 w-5" />,
    skills: [
      { name: 'End-to-end titkosítás', level: 90 },
      { name: 'Hálózati biztonság', level: 85 },
      { name: 'Penetration tesztelés', level: 75 },
      { name: 'Fenyegetés elemzés', level: 80 },
    ]
  },
  {
    id: 'blockchain',
    name: 'Blockchain',
    icon: <Database className="h-5 w-5" />,
    skills: [
      { name: 'Smart kontraktok', level: 85, certification: 'Ethereum Certified Developer' },
      { name: 'DeFi rendszerek', level: 70, inTraining: true },
      { name: 'Tokenomics', level: 75 },
      { name: 'Multi-chain fejlesztés', level: 65, inTraining: true },
    ]
  },
  {
    id: 'ai',
    name: 'Mesterséges intelligencia',
    icon: <Brain className="h-5 w-5" />,
    skills: [
      { name: 'Prediktív elemzés', level: 80 },
      { name: 'Gépi tanulás modellek', level: 75, certification: 'ML Engineer' },
      { name: 'NLP és szövegelemzés', level: 60, inTraining: true },
      { name: 'Automatizált rendszerek', level: 85 },
    ]
  },
  {
    id: 'sustainability',
    name: 'Fenntarthatóság',
    icon: <Leaf className="h-5 w-5" />,
    skills: [
      { name: 'Zöld energiaforrások', level: 70 },
      { name: 'Energiahatékonyság', level: 65, inTraining: true },
      { name: 'Környezetbarát gyártás', level: 55, inTraining: true },
      { name: 'Fenntartható logisztika', level: 60 },
    ]
  },
  {
    id: 'dev',
    name: 'Fejlesztés',
    icon: <Code className="h-5 w-5" />,
    skills: [
      { name: 'Frontend fejlesztés', level: 90, certification: 'React Expert' },
      { name: 'Backend rendszerek', level: 85 },
      { name: 'DevOps és CI/CD', level: 75 },
      { name: 'Mobile app fejlesztés', level: 70 },
    ]
  },
];

export const ongoingTrainings: MemberTraining[] = [
  { name: 'Nagy Péter', course: 'Haladó ML és NLP eszközök', progress: 65, completionDate: '2024-08-15' },
  { name: 'Kovács Anna', course: 'Blockchain biztonsági protokollok', progress: 80, completionDate: '2024-07-20' },
  { name: 'Szabó Katalin', course: 'Fenntarthatósági innováció', progress: 40, completionDate: '2024-09-30' },
  { name: 'Tóth Márk', course: 'Zero-Knowledge proofs fejlesztése', progress: 55, completionDate: '2024-07-25' },
  { name: 'Varga Zsolt', course: 'Nemzetközi szabályozás és compliance', progress: 70, completionDate: '2024-08-05' },
];
