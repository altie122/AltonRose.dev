import {Button} from '@/components/ui/button.tsx';
import {HomeIcon, LayersIcon, MenuIcon} from 'lucide-react';
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from '@/components/ui/tooltip.tsx';
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@/components/ui/navigation-menu';

function TopBar() {
    return (
        <TooltipProvider>
            <div className={'sticky top-0 z-50 flex items-center justify-center'}>
                <div className={'border-b md:border-x p-4 bg-background md:rounded-b-xl flex gap-4 w-full md:w-fit items-center justify-center h-17.25'}>
                    <Tooltip>
                        <TooltipTrigger>
                            <Button size={'icon'} asChild>
                                <a href={'/'}>
                                    <HomeIcon/>
                                    <p className={'sr-only'}>Home</p>
                                </a>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Home</p>
                        </TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger>
                            <Button size={'icon'} asChild>
                                <a href={'/portfolio'}>
                                    <LayersIcon/>
                                    <p className={'sr-only'}>Portfolio</p>
                                </a>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Portfolio</p>
                        </TooltipContent>
                    </Tooltip>
                    <NavigationMenu>
                        <NavigationMenuList>
                            <NavigationMenuItem>
                                <Button asChild>
                                    <NavigationMenuTrigger>
                                        <MenuIcon/>
                                        <p className={'sr-only'}>Menu</p>
                                    </NavigationMenuTrigger>
                                </Button>
                                <NavigationMenuContent className={"w-fit"}>
                                    <NavigationMenuLink href={'/#about-me'}>
                                        <div className="flex flex-col gap-1 text-sm">
                                            <div className="leading-none font-medium">About me</div>
                                        </div>
                                    </NavigationMenuLink>
                                    <NavigationMenuLink href={'/#resume'}>Resume</NavigationMenuLink>
                                    <NavigationMenuLink href={'/#boards'}>Boards</NavigationMenuLink>
                                    <NavigationMenuLink href={'/contact'}>Contact</NavigationMenuLink>
                                </NavigationMenuContent>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>
                </div>
            </div>
        </TooltipProvider>
    );
}

export default TopBar;
