
import { Shield, Cpu, Scale, Calculator, Lock, Key } from "lucide-react";
import { SkillCategory, MemberTraining } from "../types/expertise";

export const quantumSkillCategories: SkillCategory[] = [
  {
    id: 'quantum-computing',
    name: 'Kvantumszámítógép',
    icon: Cpu,
    securityLevel: 'top-secret',
    skills: [
      { name: 'Kvantumalgoritmusok', level: 85, securityClearance: 'L4' },
      { name: 'Kvantum error-correction', level: 70, inTraining: true, securityClearance: 'L3' },
      { name: 'Qubit vezérlés', level: 80, certification: 'QPro' },
      { name: 'Kvantum szimuláció', level: 75, securityClearance: 'L4' },
    ]
  },
  {
    id: 'quantum-security',
    name: 'Kvantumbiztonság',
    icon: Lock,
    securityLevel: 'top-secret',
    skills: [
      { name: 'Post-kvantum kriptográfia', level: 90, certification: 'QCSE' },
      { name: 'Kvantum kulcscsere (QKD)', level: 85, securityClearance: 'L5' },
      { name: 'Kvantumrezisztens protokollok', level: 75, inTraining: true },
      { name: 'Kvantum véletlen szám generálás', level: 80 },
    ]
  },
  {
    id: 'legal',
    name: 'Jogi Tanácsadás',
    icon: Scale,
    securityLevel: 'confidential',
    skills: [
      { name: 'Kvantum-szabályozás', level: 65, inTraining: true },
      { name: 'IP védelem', level: 80, certification: 'IP Law Cert' },
      { name: 'Titoktartási megállapodások', level: 90 },
      { name: 'Nemzetközi jog', level: 75 },
    ]
  },
  {
    id: 'financial',
    name: 'Pénzügyi Tervezés',
    icon: Calculator,
    securityLevel: 'secret',
    skills: [
      { name: 'Kvantumprojekt finanszírozás', level: 85 },
      { name: 'Adóstruktúrák', level: 70, securityClearance: 'L2' },
      { name: 'Költségvetés tervezés', level: 80 },
      { name: 'Befektetési stratégiák', level: 75, inTraining: true },
    ]
  },
  {
    id: 'crypto',
    name: 'Kriptográfia',
    icon: Key,
    securityLevel: 'secret',
    skills: [
      { name: 'Homomorf titkosítás', level: 85, securityClearance: 'L3' },
      { name: 'Zero-knowledge proofs', level: 70, inTraining: true },
      { name: 'Multi-party computation', level: 65, securityClearance: 'L4' },
      { name: 'End-to-end titkosítás', level: 90, certification: 'E2E Expert' },
    ]
  },
];

export const quantumTrainings: MemberTraining[] = [
  { name: 'Tóth Márk', course: 'Kvantumszámítógép architektúrák', progress: 75, completionDate: '2024-08-15' },
  { name: 'Nagy Péter', course: 'Kvantum gépi tanulás', progress: 60, completionDate: '2024-09-30' },
  { name: 'Szabó Katalin', course: 'Kvantumfizika alapok', progress: 85, completionDate: '2024-07-20' },
  { name: 'Kovács Anna', course: 'Post-kvantum kriptográfia', progress: 50, completionDate: '2024-10-15' },
  { name: 'Varga Zsolt', course: 'Kvantum algoritmusok', progress: 40, completionDate: '2024-11-30' },
];
