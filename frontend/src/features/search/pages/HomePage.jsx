import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers, Sprout, Settings, Cpu, Utensils, Package,
  Grid2X2, Search, MessagesSquare, Handshake,
  FlaskConical, Car, ShieldCheck, Briefcase,
  Tractor, Stethoscope, Shirt, Armchair
} from 'lucide-react';

import SearchBar from '../components/SearchBar';
import { catalogApi } from '../../listings/api/catalogApi';
import { useResource } from '../../../shared/hooks/useResource';
import { ErrorState } from '../../../shared/ui/Feedback';
import Button from '../../../shared/ui/Button';

const icons = {
  Layers, Sprout, Settings, Cpu, Utensils, Package,
  FlaskConical, Car, ShieldCheck, Briefcase,
  Tractor, Stethoscope, Shirt, Armchair
};

const defaultIcons = [
  Layers, Sprout, Settings, Cpu, Utensils, Package,
  FlaskConical, Car, ShieldCheck, Briefcase,
  Tractor, Stethoscope, Shirt, Armchair
];

const defaultColors = [
  'blue', 'green', 'purple', 'blue', 'orange', 'orange',
  'purple', 'blue', 'green', 'navy',
  'green', 'blue', 'orange', 'purple'
];

export default function HomePage() {

  const [isExpanded, setIsExpanded] = useState(false);

  const { data: categories, error, reload } = useResource(
      useCallback(() => catalogApi.categories(), [])
  );

  // 백엔드에서 가져온 카테고리를 ID 순서대로 정렬
  const sortedCategories = [...(categories ?? [])].sort(
      (a, b) => Number(a.id) - Number(b.id)
  );

  // 카테고리 개수에 따른 전체 행의 개수
  const rowCount = Math.max(
      1,
      Math.ceil(sortedCategories.length / 6)
  );

  return <>
    <section className="hero">
      <div className="container hero-inner">

        <div className="hero-copy">
          <p className="eyebrow">
            BETTER CONNECTION, BETTER BUSINESS
          </p>

          <p className="hero-intro">
            기업 간 거래처를 쉽고 빠르게 찾는
          </p>

          <h1>
            B2B 거래처 연결 플랫폼<br />
            <span>Deal</span>Bridge
          </h1>

          <p className="hero-description">
            원하는 품목을 공급하거나 구매할 업체를<br />
            지금 바로 찾아보세요.
          </p>
        </div>

        <div className="hero-art">
          <img
              src="/businessPartner.jpg"
              alt="하늘 아래 현대적인 산업용 건물 일러스트"
          />

          <div className="hero-caption">
            <span className="caption-mark" />
            새로운 비즈니스가 연결되는 곳
          </div>
        </div>

      </div>
    </section>

    <div className="container home-content">
      <SearchBar large/>
      
      <section
          className="home-guide"
          aria-labelledby="home-guide-title"
      >

        <div>
          <p className="eyebrow">
            BUSINESS, CONNECTED
          </p>

          <h2 id="home-guide-title">
            좋은 거래의 시작을<br />
            딜브릿지와 함께하세요.
          </h2>

          <Button
              variant="outline"
              size="sm"
              to="/guide"
          >
            이용 가이드 보기
          </Button>
        </div>

        <div className="guide-steps">

          {[
            [
              Search,
              '필요한 거래처 검색',
              '품목과 지역으로 꼭 맞는 업체를 찾아보세요.'
            ],
            [
              Handshake,
              '우리 업체 품목 등록',
              '공급 가능·구매 희망 품목을 알려주세요.'
            ],
            [
              MessagesSquare,
              '거래처와 직접 대화',
              '관심 있는 업체와 채팅으로 연결하세요.'
            ]
          ].map(([Icon, title, text]) => (

              <div className="guide-step" key={title}>

                <div className="soft-icon">
                  <Icon size={22} />
                </div>

                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>

              </div>

          ))}

        </div>

      </section>

    </div>
  </>;
}

