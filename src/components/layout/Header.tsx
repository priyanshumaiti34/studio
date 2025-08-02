
'use client';

import Link from 'next/link';
import { Code, Lightbulb, Menu, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './ThemeToggle';
import { useProgress } from '@/components/providers/progress-provider';
import { Progress } from '@/components/ui/progress';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { codeGolfLevels, getTotalLevelsCount } from '@/config/levels';

export function Header() {
  const { progress, getTotalCompletedLevels, getCurrentSetInfo } = useProgress();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const pathname = usePathname();

  const [completedLevelsCount, setCompletedLevelsCount] = useState(0);
  const [totalLevelsCount, setTotalLevelsCount] = useState(0);
  
  useEffect(() => {
    setCompletedLevelsCount(getTotalCompletedLevels());
    setTotalLevelsCount(getTotalLevelsCount());
  }, [progress, getTotalCompletedLevels]);

  const overallProgress = totalLevelsCount > 0 ? (completedLevelsCount / totalLevelsCount) * 100 : 0;
  const currentSetInfo = getCurrentSetInfo();


  const navItems = [
    { href: '/', label: 'Home', icon: <Lightbulb className="mr-2 h-4 w-4" /> },
    { href: '/levels', label: 'Challenges', icon: <Code className="mr-2 h-4 w-4" /> },
  ];

  const closeSheet = () => setIsSheetOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <Award className="h-6 w-6 text-primary" />
          <span className="font-bold sm:inline-block text-lg">
            Soumyak's Code Golf
          </span>
        </Link>

        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`transition-colors hover:text-foreground/80 ${pathname === item.href ? 'text-foreground font-semibold' : 'text-foreground/60'}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end space-x-2">
          {(pathname.startsWith('/levels') || pathname.startsWith('/game-complete')) && (
            <div className="w-32 md:w-48 hidden sm:block">
               <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>
                      <Progress value={overallProgress} className="h-2 mb-1" />
                      {currentSetInfo && <p className="text-xs text-muted-foreground text-center">Set {currentSetInfo.currentSetIndex + 1} / {currentSetInfo.totalSets}</p>}
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{completedLevelsCount} of {totalLevelsCount} total challenges completed ({overallProgress.toFixed(0)}%)</p>
                     {currentSetInfo && <p>Current Set: {currentSetInfo.setName} ({currentSetInfo.completedInSet}/{currentSetInfo.levelsInSet} done)</p>}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          )}
          <ThemeToggle />

          <div className="md:hidden">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle className="flex items-center">
                     <Award className="h-5 w-5 mr-2 text-primary" /> Soumyak's Code Golf
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col space-y-4 mt-6">
                  {navItems.map(item => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeSheet}
                      className={`flex items-center py-2 px-3 rounded-md text-base transition-colors hover:bg-accent ${pathname === item.href ? 'bg-accent font-semibold text-accent-foreground' : 'text-muted-foreground'}`}
                    >
                      {item.icon} {item.label}
                    </Link>
                  ))}
                </nav>
                 {(pathname.startsWith('/levels') || pathname.startsWith('/game-complete')) && (
                    <div className="mt-6">
                        <p className="text-sm text-muted-foreground mb-1">Overall Progress:</p>
                        <Progress value={overallProgress} className="h-2" />
                        <p className="text-xs text-muted-foreground mt-1 text-center">{completedLevelsCount} / {totalLevelsCount} completed</p>
                        {currentSetInfo && <p className="text-xs text-muted-foreground mt-1 text-center">Set: {currentSetInfo.setName} ({currentSetInfo.completedInSet}/{currentSetInfo.levelsInSet})</p>}
                    </div>
                )}
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
