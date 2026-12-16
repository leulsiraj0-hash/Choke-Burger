import React from 'react';
import { ArrowRight, Flame, MapPin, Sparkles, Users } from 'lucide-react';
import type { Branch } from '../types/cms';
import { FoodImage } from '../components/FoodImage';
import { HeroBackground } from '../components/HeroBackground';
import {
  IMG_BRANCH_INTERIOR,
  IMG_CHEESE_PULL,
  IMG_CHICKEN_BURGER,
  IMG_TRIPLE_BURGER,
} from '../data/seedData';

interface AboutPageProps {
  branches: Branch[];
  onNavigate: (path: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ branches, onNavigate }) => {
  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Hero with Placeholder Background */}
      <section className="relative bg-[#0B0B0D] text-white py-16 sm:py-24 overflow-hidden border-b border-white/10">
        <HeroBackground
          src={IMG_CHEESE_PULL}
          alt="CHOKE BURGER freshly seared double cheeseburger"
          eager
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium text-[#FBB019]">About CHOKE BURGER</p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
              Flame-Seared Burgers. Four Addis Kitchens.
            </h1>
            <p className="text-base text-neutral-300 leading-relaxed">
              CHOKE BURGER is an Addis Ababa burger house built around one craft: seared beef smash burgers and crunchy golden chicken sandwiches made fresh to order, paired with cold milkshakes, mojitos, and seasoned fries.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/menu')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#E51919] hover:bg-[#C41414] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <span>Explore Our Menu</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/locations')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium text-sm border border-white/15 transition-colors cursor-pointer"
              >
                <span>See All 4 Branches</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] rounded-2xl overflow-hidden border border-white/15">
            <FoodImage
              src={IMG_BRANCH_INTERIOR}
              alt="Inside CHOKE BURGER Addis Ababa"
              eager
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Four Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: Flame,
              title: '01. Triple & Smash Beef',
              body: 'From Single Beef Choke Specials to Triple Beef stacks, every patty is seared to order for crisp edges, melted cheddar pull, and juicy depth.',
            },
            {
              icon: Sparkles,
              title: '02. Crispy Chicken & Sauce',
              body: 'Golden buttermilk-style chicken fillets, spicy glazed chicken burgers, and our signature Choke Special Sauce made daily in-house.',
            },
            {
              icon: Users,
              title: '03. Built for Every Table',
              body: 'Quick solo lunches, evening friend hangouts, Special Kids Packages, thick milkshakes, and fresh mojitos for the whole table.',
            },
            {
              icon: MapPin,
              title: '04. Across Addis Ababa',
              body: `Serving guests daily across ${branches.map((b) => b.name).join(', ')}, plus citywide delivery via KLIK (664) and Beu (9533).`,
            },
          ].map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-6 rounded-xl bg-[#F7F7F8] border border-neutral-200 space-y-3"
              >
                <Icon className="w-5 h-5 text-[#E51919]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-[#111113]">
                  {pillar.title}
                </h2>
                <p className="text-sm text-neutral-600 leading-relaxed">{pillar.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editorial Photography Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="aspect-[4/3] rounded-xl overflow-hidden border border-neutral-200">
            <FoodImage
              src={IMG_TRIPLE_BURGER}
              alt="Triple Beef Choke Special stack"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] rounded-xl overflow-hidden border border-neutral-200">
            <FoodImage
              src={IMG_CHEESE_PULL}
              alt="Melted cheddar pull on CHOKE burger"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] rounded-xl overflow-hidden border border-neutral-200">
            <FoodImage
              src={IMG_CHICKEN_BURGER}
              alt="Crispy golden chicken burger with signature sauce"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
