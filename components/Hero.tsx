import React from 'react';

const Hero: React.FC = () => {
    return (
        <div className="bg-gray-900">
            <div className="container mx-auto px-4 md:px-8 py-20 md:py-28 text-center">
                <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
                    <span className="block">Unbiased Reviews.</span>
                    <span className="block text-indigo-400">Expert Insights.</span>
                </h1>
                <p className="mt-6 max-w-lg mx-auto text-lg text-gray-400 sm:max-w-xl">
                    We leverage AI to analyze and review top products, giving you the clarity you need to make informed decisions. Discover the best with Yclep.
                </p>
            </div>
        </div>
    );
};

export default Hero;
