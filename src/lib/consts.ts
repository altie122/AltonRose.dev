import type {projectsType} from './types';

export const projects: projectsType[] = [
    {
        id: 1,
        opensource: false,
        title: 'Altie122 Studios',
        description:
            'Altie122 Studios, LLC is a company I started in 2025 to make software. Altie122 Studios is the home of the majority of my projects.',
        url: 'https://studios.altie122.xyz',
        imageURL:
            {
                light: '/Altie122 Studios Branding/clear/full/light.svg',
                dark: '/Altie122 Studios Branding/clear/full/dark.svg',
            },
        type: "Website",
        allowEmbedded: true,
        highlighted: true,
    },
    {
        id: 2,
        opensource: "altie122/GPE104-3D-Rose-Alton",
        title: '3D U.A.T',
        description:
            'The first game I shipped. First made during one of my first college classes but I still work on updates because I found it far too fun to stop!',
        url: 'https://altie122.itch.io/gpe104-p3-3d-uat',
        imageURL: "/QK3nYU.png",
        type: "Game",
        allowEmbedded: true,
        highlighted: false,
        embedURL: "https://itch.io/embed/5195189"
    },
];
