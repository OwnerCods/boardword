'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { hardhat } from 'viem/chains';
import {
  ChatBubbleLeftEllipsisIcon,
  Bars3Icon,
  GlobeAltIcon,
  ClipboardDocumentListIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';
import {
  FaucetButton,
  RainbowKitCustomConnectButton,
} from '~~/components/scaffold-eth';
import { useOutsideClick, useTargetNetwork } from '~~/hooks/scaffold-eth';

type HeaderMenuLink = {
  label: string;
  href: string;
  icon?: React.ReactNode;
};

type DropdownMenuLink = {
  label: string;
  href: string;
};

export const menuLinks: HeaderMenuLink[] = [
  {
    label: 'Home',
    href: '/',
    icon: <ChatBubbleLeftEllipsisIcon className="h-4 w-4" />,
  },
  {
    label: 'Debug',
    href: '/debug',
    icon: <ClipboardDocumentListIcon className="h-4 w-4" />,
  },
  {
    label: 'Crypto',
    href: '/crypto',
    icon: <GlobeAltIcon className="h-4 w-4" />,
  },
  {
    label: 'Syndicate web3',
    href: '/admin',
    icon: <GlobeAltIcon className="h-4 w-4" />,
  },
  {
    label: 'Staking',
    href: '/staiking',
    icon: <GlobeAltIcon className="h-4 w-4" />,
  },
];

export const faqDropdownLinks: DropdownMenuLink[] = [
  {
    label: 'FAQ',
    href: '/faq',
  },
  {
    label: 'Contact',
    href: '/contact',
  },
];

// Компонент для десктопного дропдауна
const FAQDropdownDesktop = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);

  useOutsideClick(dropdownRef, () => {
    setIsOpen(false);
  });

  const isFaqActive = pathname === '/faq1' || pathname === '/faq2';

  return (
    <li ref={dropdownRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`${
          isFaqActive ? 'bg-secondary shadow-md' : ''
        } hover:bg-secondary focus:!bg-secondary active:!text-neutral grid grid-flow-col gap-2 rounded-full px-3 py-1.5 text-sm hover:shadow-md items-center`}
      >
        <ClipboardDocumentListIcon className="h-4 w-4" />
        <span>FAQ</span>
        {isOpen ? (
          <ChevronUpIcon className="h-3 w-3" />
        ) : (
          <ChevronDownIcon className="h-3 w-3" />
        )}
      </button>
      
      {isOpen && (
        <ul className="absolute top-full left-0 mt-2 w-48 bg-base-100 rounded-box shadow-lg border border-base-300 z-30">
          {faqDropdownLinks.map(({ label, href }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`${
                    isActive ? 'bg-secondary' : ''
                  } block  m-1 text-sm hover:bg-secondary hover:rounded-box`}
                  onClick={() => setIsOpen(false)}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
};

// Компонент для мобильного дропдауна
const FAQDropdownMobile = () => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const isFaqActive = pathname === '/faq1' || pathname === '/faq2';

  return (
    <li>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className={`${
          isFaqActive ? 'bg-secondary shadow-md' : ''
        } hover:bg-secondary focus:!bg-secondary active:!text-neutral grid grid-flow-col gap-2 rounded-full px-3 py-1.5 text-sm hover:shadow-md items-center w-full justify-between`}
      >
        <div className="flex items-center gap-2">
          <ClipboardDocumentListIcon className="h-4 w-4" />
          <span>FAQ</span>
        </div>
        {isOpen ? (
          <ChevronUpIcon className="h-3 w-3" />
        ) : (
          <ChevronDownIcon className="h-3 w-3" />
        )}
      </button>
      
      {isOpen && (
        <ul className="ml-4 mt-2 space-y-1">
          {faqDropdownLinks.map(({ label, href }) => {
            const isActive = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`${
                    isActive ? 'bg-secondary' : ''
                  } block px-4 py-2 text-sm hover:bg-secondary hover:rounded-box rounded-box`}
                  onClick={() => setIsOpen(false)}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </li>
  );
};

type HeaderMenuLinksProps = {
  isMobile?: boolean;
};

export const HeaderMenuLinks = ({ isMobile = false }: HeaderMenuLinksProps) => {
  const pathname = usePathname();

  return (
    <>
      {menuLinks.map(({ label, href, icon }) => {
        const isActive = pathname === href;
        return (
          <li key={href}>
            <Link
              href={href}
              className={`${
                isActive ? 'bg-secondary shadow-md' : ''
              } hover:bg-secondary focus:!bg-secondary active:!text-neutral grid grid-flow-col gap-2 rounded-full px-3 py-1.5 text-sm hover:shadow-md`}
            >
              {icon}
              <span>{label}</span>
            </Link>
          </li>
        );
      })}
      
      {/* Добавляем FAQ дропдаун */}
      {isMobile ? <FAQDropdownMobile /> : <FAQDropdownDesktop />}
    </>
  );
};

/**
 * Site header
 */
export const Header = () => {
  const { targetNetwork } = useTargetNetwork();
  const isLocalNetwork = targetNetwork.id === hardhat.id;

  const burgerMenuRef = useRef<HTMLDetailsElement>(null);
  useOutsideClick(burgerMenuRef, () => {
    burgerMenuRef?.current?.removeAttribute('open');
  });

  return (
    <div className="navbar bg-base-100 shadow-secondary sticky top-0 z-20 min-h-0 shrink-0 justify-between px-0 shadow-md sm:px-2 lg:static">
      <div className="navbar-start w-auto lg:w-1/2">
        <details className="dropdown" ref={burgerMenuRef}>
          <summary className="btn btn-ghost ml-1 hover:bg-transparent lg:hidden">
            <Bars3Icon className="h-1/2" />
          </summary>
          <ul
            className="menu menu-compact dropdown-content bg-base-100 rounded-box mt-3 w-52 p-2 shadow-sm"
            onClick={(e) => {
              // Закрываем меню при клике на любую ссылку (прямую или внутри FAQ)
              if ((e.target as HTMLElement).closest('a[href]')) {
                burgerMenuRef?.current?.removeAttribute('open');
              }
            }}
          >
            <HeaderMenuLinks isMobile={true} />
          </ul>
        </details>
        <Link
          href="/"
          className="mr-6 ml-4 hidden shrink-0 items-center gap-2 lg:flex"
        >
          <div className="relative flex h-10 w-10">
            <Image
              alt="Crypto Syndicate"
              className="cursor-pointer rounded-full"
              fill
              src="/logo.png"
            />
          </div>
          <div className="flex flex-col">
            <span className="leading-tight font-bold">Crypto Syndicate</span>
            <span className="text-xs">Ethereum dev stack</span>
          </div>
        </Link>
        <ul className="menu menu-horizontal hidden gap-2 px-1 lg:flex lg:flex-nowrap">
          <HeaderMenuLinks isMobile={false} />
        </ul>
      </div>
      <div className="navbar-end mr-4 grow">
        <RainbowKitCustomConnectButton />
        {isLocalNetwork && <FaucetButton />}
      </div>
    </div>
  );
};