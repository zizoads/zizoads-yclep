
import React from 'react';

const PublicFooter: React.FC = () => {
    return (
        <footer className="bg-white border-t border-gray-200">
            <div className="container mx-auto px-4 md:px-8 py-8">
                <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
                    <p>&copy; {new Date().getFullYear()} Yclep. All rights reserved.</p>
                    <div className="flex items-center space-x-6 mt-4 md:mt-0">
                         <a href="#/site/about" className="hover:text-indigo-600 transition-colors">About Us</a>
                         <a href="#/site/contact" className="hover:text-indigo-600 transition-colors">Contact</a>
                         <a href="#/site/privacy" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default PublicFooter;