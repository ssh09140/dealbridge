import BusinessCard from './BusinessCard';
import { EmptyState } from '../../../shared/ui/Feedback';

export default function BusinessList({ businesses, keyword = '' }) {
    if (!businesses.length) {
        return (
            <EmptyState
                title="검색 조건에 맞는 거래처가 없습니다."
                description="카테고리나 지역 조건을 변경해 보세요."
            />
        );
    }

    return (
        <div className="business-list">
            {businesses.map(business => (
                <BusinessCard
                    key={business.id}
                    business={business}
                    keyword={keyword}
                />
            ))}
        </div>
    );
}
