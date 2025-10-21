import React from 'react';

const PublicFooter: React.FC = () => {
    return (
        <footer className="bg-white border-t border-gray-200">
            <div className="container mx-auto px-4 md:px-8 py-6 flex flex-col sm:flex-row justify-between items-center text-sm text-gray-500">
                <p>&copy; {new Date().getFullYear()} Yclep. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default PublicFooter;