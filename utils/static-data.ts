interface PROJECTS_INTERFACE {
  id: number;
  isPublic?: boolean;
  updatedAt?: string;
  category: "frontend" | "backend";
  title: string;
  shortDesc: string;
  fullDesc: string;
  tech: string[];
  challenges: string;
  color: string;
  darkColor: string;
  textColor: string;
  darkTextColor: string;
  images: string[];
  deploymentUrL?: string;
  sourceCodeUrl: string;
  showSourceCodeUrl?: boolean;
  showDeploymentUrl?: boolean;
}

const PROJECTS: PROJECTS_INTERFACE[] = [
  {
    id: 6,
    category: "frontend",
    title: "Chat with PDF",
    shortDesc:
      "Interactive PDF workspace with document uploads, previews, and streaming chat.",
    fullDesc:
      "A PDF workspace for uploading documents, previewing PDFs, and chatting with their content through streaming responses and source references. Built with Next.js and React, it supports guest workspaces, account upgrades, chat history, message editing and regeneration, and document management with trash and restore. The frontend connects to a NestJS backend or runs independently as a browser-persistent demo using Mock Service Worker (MSW).",
    tech: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS 4",
      "TanStack Query",
      "Axios",
      "React-PDF",
      "MSW",
      "Docker",
    ],
    challenges:
      "Coordinating streaming chat responses, message branches, and asynchronous PDF upload processing while keeping server state synchronized with TanStack Query. Implemented session refresh and guest-to-account upgrades, alongside a persistent MSW demo that stores workspace data in localStorage and uploaded PDFs in IndexedDB.",
    color: "bg-purple-500",
    darkColor: "dark:bg-purple-600",
    textColor: "text-white",
    darkTextColor: "dark:text-white",
    images: [
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/chat-with-pdf/chat-with-pdf-1.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/chat-with-pdf/chat-with-pdf-2.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/chat-with-pdf/chat-with-pdf-3.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/chat-with-pdf/chat-with-pdf-4.png",
    ],
    sourceCodeUrl: "https://github.com/adamandp/chat-with-pdf-fe",
    deploymentUrL: "https://dam-chat-with-pdf.vercel.app/",
  },
  {
    id: 7,
    category: "backend",
    title: "Chat with PDF",
    shortDesc:
      "PDF processing and streaming chat API with background jobs and vector storage.",
    fullDesc:
      "The NestJS backend behind Chat with PDF, providing guest and account authentication, chat sessions, streaming chat generation, and document management. PDFs upload directly to MinIO through presigned URLs and are processed in the background with BullMQ. PostgreSQL and Prisma manage application data, while Milvus provides vector storage for document retrieval.",
    tech: [
      "NestJS",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "BullMQ",
      "MinIO",
      "Milvus",
      "LangChain",
      "Docker",
    ],
    challenges:
      "Coordinating direct PDF uploads, background processing, and document retrieval across MinIO, BullMQ, and Milvus. Exposing upload progress and chat generation through Server-Sent Events while maintaining authenticated access to documents and chat sessions.",
    color: "bg-cyan-400",
    darkColor: "dark:bg-cyan-500",
    textColor: "text-black",
    darkTextColor: "dark:text-black",
    images: ["https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/chat-with-pdf-be/chat-with-pdf-be.png"],
    sourceCodeUrl: "https://github.com/adamandp/chat-with-pdf-be",
  },
  {
    id: 1,
    category: "frontend",
    title: "Creamy Cream",
    shortDesc:
      "Full-featured e-commerce storefront with cart and checkout simulation.",
    fullDesc:
      "A premium e-commerce web application for handcrafted ice cream products, featuring a complete shopping experience from product browsing to checkout. Built with Next.js and modern tooling, the app simulates a full-stack environment using Mock Service Worker (MSW), with Redux Toolkit handling cart and checkout state, and TanStack Query managing server data.",
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Redux Toolkit",
      "TanStack Query",
      "Axios",
      "MSW",
      "Docker",
    ],
    challenges:
      "Managing a clear separation between server state and client state using both TanStack Query and Redux Toolkit. Ensured predictable state flow for cart and checkout while simulating real API interactions using MSW, maintaining scalability for future backend integration.",
    color: "bg-yellow-400",
    darkColor: "dark:bg-yellow-500",
    textColor: "text-black",
    darkTextColor: "dark:text-black",
    images: [
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-1.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-2.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-3.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-4.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-5.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-6.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-7.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-8.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-9.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-10.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-11.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-12.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-13.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-14.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream/creamy-cream-15.png",
    ],
    deploymentUrL: "https://dam-creamy-cream.vercel.app/",
    sourceCodeUrl: "https://github.com/adamandp/dam-creamy-cream",
  },
  {
    id: 8,
    category: "backend",
    title: "Creamy Cream",
    shortDesc:
      "E-commerce API for product catalogs, carts, orders, and promotions.",
    fullDesc:
      "A modular NestJS backend for the Creamy Cream storefront, covering authentication, user sessions, product catalogs, inventory, carts, orders, payments, and shipments. PostgreSQL and Prisma model the commerce data, including product discounts, vouchers, reviews, and customer addresses. The project also includes product analytics, recommendations, and API documentation with Swagger.",
    tech: [
      "NestJS",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "JWT",
      "Zod",
      "Swagger",
      "Cloudinary",
    ],
    challenges:
      "Structuring interconnected commerce domains across dedicated NestJS modules. Modeling stock reservations, order pricing, discounts, and voucher redemption alongside payment and shipment lifecycles, while keeping user sessions and access control consistent across the API.",
    color: "bg-orange-400",
    darkColor: "dark:bg-orange-500",
    textColor: "text-black",
    darkTextColor: "dark:text-black",
    images: ["https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/creamy-cream-be/creamy-cream-be.png"],
    sourceCodeUrl: "https://github.com/adamandp/dam-creamy-cream-be",
  },
  {
    id: 5,
    category: "frontend",
    title: "Shop Control",
    shortDesc: "Next-gen e-commerce analytics & management suite.",
    fullDesc:
      "A high-performance internal dashboard designed for data-driven shop management. It features real-time geospatial user tracking across Indonesia, complex financial reporting with interactive visualizations, and automated inventory control systems.",
    tech: [
      "Next.js 16",
      "Maplibre GL",
      "React 19",
      "TanStack Query",
      "Recharts",
      "Tailwind CSS 4",
    ],
    challenges:
      "Optimizing data density and visual performance for complex charts and geospatial maps. Implemented Mock Service Worker (MSW) for a seamless offline-first development experience and utilized React 19's latest features for efficient state synchronization across nested analytics layouts.",
    color: "bg-indigo-600",
    darkColor: "dark:bg-indigo-500",
    textColor: "text-white",
    darkTextColor: "dark:text-white",
    images: [
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/shop-control/shop-control-1.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/shop-control/shop-control-2.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/shop-control/shop-control-3.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/shop-control/shop-control-4.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/shop-control/shop-control-5.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/shop-control/shop-control-6.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/shop-control/shop-control-7.png",
    ],
    deploymentUrL: "https://dam-shop-control.vercel.app/",
    sourceCodeUrl: "https://github.com/adamandp/dam-shop-control",
  },
  {
    id: 2,
    category: "frontend",
    title: "Company Profile",
    shortDesc: "Neo-brutalist landing page for a modern advertising agency.",
    fullDesc:
      "A visually bold company profile website designed using the Neo-Brutalism style, focused on strong brand identity and high-impact storytelling. Built with React and Vite, the application delivers a responsive and engaging user experience through structured sections such as hero, services, testimonials, and FAQ, combined with smooth animations and interactive components.",
    tech: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "shadcn/ui",
      "Radix UI",
      "React Slick",
    ],
    challenges:
      "Maintaining visual consistency across irregular Neo-Brutalist layouts while ensuring responsiveness on all screen sizes. Carefully structured components and spacing to balance bold aesthetics with usability, accessibility, and performance.",
    color: "bg-pink-400",
    darkColor: "dark:bg-pink-500",
    textColor: "text-white",
    darkTextColor: "dark:text-white",
    images: [
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/company-profile/company-profile-1.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/company-profile/company-profile-2.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/company-profile/company-profile-3.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/company-profile/company-profile-4.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/company-profile/company-profile-5.png",
    ],
    deploymentUrL: "https://dam-company-profile.vercel.app/",
    sourceCodeUrl: "https://github.com/adamandp/dam-company-profile",
  },
  {
    id: 3,
    category: "frontend",
    title: "Neural Classifier — Web",
    shortDesc:
      "Web app for classifying brain signals into neurological conditions.",
    fullDesc:
      "A web-based application designed to classify brain signal data into neurological conditions such as Normal, Mild Cognitive Impairment (MCI), and Alzheimer's. Built with a modern frontend stack, the app provides an interactive and responsive interface for visualizing classification results and experimenting with model outputs.",
    tech: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "TanStack Query",
      "Axios",
      "MSW",
    ],
    challenges:
      "Handling asynchronous data flows and ensuring consistent state across the app using TanStack Query. Also addressed development without a real backend by implementing API mocking with MSW, while maintaining a scalable and clean architecture for future integration with real machine learning models.",
    color: "bg-cyan-400",
    darkColor: "dark:bg-cyan-500",
    textColor: "text-black",
    darkTextColor: "dark:text-black",
    images: [
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier/neural-classifier-1.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier/neural-classifier-2.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier/neural-classifier-3.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier/neural-classifier-4.png",
    ],
    deploymentUrL: "https://dam-neural-classifier.vercel.app/",
    sourceCodeUrl: "https://github.com/adamandp/dam-neural-classifier",
  },

  {
    id: 9,
    category: "backend",
    title: "Neural Classifier",
    shortDesc:
      "EEG signal processing and machine learning inference API.",
    fullDesc:
      "A FastAPI backend for experimental EEG signal analysis and classification into Normal, Mild Cognitive Impairment (MCI), and Alzheimer's categories. PostgreSQL stores job metadata and classification results, while MinIO manages EEG files. Python signal-processing and machine learning libraries support the analysis pipeline, with Docker Compose orchestrating the services.",
    tech: [
      "FastAPI",
      "Python",
      "PostgreSQL",
      "SQLAlchemy",
      "Alembic",
      "MinIO",
      "MNE",
      "NumPy",
      "SciPy",
      "Docker Compose",
    ],
    challenges:
      "Connecting EEG file storage, signal processing, and model inference with persistent job metadata and classification results. Keeping large signal files in object storage while organizing database access and service configuration across a containerized stack.",
    color: "bg-indigo-500",
    darkColor: "dark:bg-indigo-600",
    textColor: "text-white",
    darkTextColor: "dark:text-white",
    images: ["https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier-be/dam-neural-classifier.png"],
    sourceCodeUrl:
      "https://github.com/adamandp/dam-neural-classifier-full/tree/master/be",
  },
  {
    id: 10,
    category: "frontend",
    title: "Neural Classifier — Mobile",
    shortDesc:
      "Mobile interface for exploring EEG signal classification and analysis.",
    fullDesc:
      "A React Native and Expo mobile client for the Neural Classifier project. Built with TypeScript and Expo Router, it brings the EEG analysis workflow to mobile with document selection and charting libraries. TanStack Query and Axios handle API data, while native navigation and gesture libraries support the mobile interface.",
    tech: [
      "React Native",
      "Expo",
      "TypeScript",
      "Expo Router",
      "TanStack Query",
      "Axios",
      "React Native Chart Kit",
      "Expo Document Picker",
    ],
    challenges:
      "Adapting an EEG analysis interface to smaller screens while organizing file selection, API data, and charts within a mobile navigation flow. Separating server state from screen interactions using TanStack Query and Expo Router.",
    color: "bg-pink-400",
    darkColor: "dark:bg-pink-500",
    textColor: "text-black",
    darkTextColor: "dark:text-black",
    images: [
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier-mobile/dam-neural-classifier-1.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier-mobile/dam-neural-classifier-2.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier-mobile/dam-neural-classifier-3.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier-mobile/dam-neural-classifier-4.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier-mobile/dam-neural-classifier-5.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/neural-classifier-mobile/dam-neural-classifier-6.png",
    ],
    sourceCodeUrl:
      "https://github.com/adamandp/dam-neural-classifier-full/tree/master/mobile",
  },
  {
    id: 4,
    category: "frontend",
    title: "Rate Rush",
    shortDesc:
      "Logistics aggregator for comparing shipping rates across multiple couriers.",
    fullDesc:
      "A high-performance logistics aggregator that allows users to compare shipping rates from 15+ couriers across Indonesia in real time. Built with Nuxt 4 and Vue 3, the app provides a fast, responsive, and modern interface with transparent pricing and seamless user experience.",
    tech: [
      "Nuxt 4",
      "Vue 3",
      "TypeScript",
      "Tailwind CSS",
      "Nuxt UI",
      "TanStack Query",
      "Axios",
    ],
    challenges:
      "Handling multiple API integrations while maintaining fast response times and consistent data across the UI. Optimized data fetching and caching using TanStack Query, and structured the app to ensure scalability and maintainability as more courier services and features are added.",
    color: "bg-lime-400",
    darkColor: "dark:bg-lime-500",
    textColor: "text-black",
    darkTextColor: "dark:text-black",
    images: [
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/rate-rush/rate-rush-1.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/rate-rush/rate-rush-2.png",
      "https://br-shy-heart-bip3yfqv.storage.c-5.ap-southeast-1.aws.neon.tech/portfolio-assets/projects/rate-rush/rate-rush-3.png",
    ],
    deploymentUrL: "https://dam-rate-rush.vercel.app/",
    sourceCodeUrl: "https://github.com/adamandp/dam-rate-rush",
  },
];

export { PROJECTS, type PROJECTS_INTERFACE };
