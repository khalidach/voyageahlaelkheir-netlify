
import React from 'react';

const galleryImages = [
  { id: 1, src: '/gallery/1.jpg', alt: 'Trip Photo 1' },
  { id: 2, src: '/gallery/2.jpg', alt: 'Trip Photo 2' },
  { id: 3, src: '/gallery/3.jpg', alt: 'Trip Photo 3' },
  { id: 4, src: '/gallery/4.jpg', alt: 'Trip Photo 4' },
  { id: 5, src: '/gallery/5.jpg', alt: 'Trip Photo 5' },
];

const Gallery = () => {
  return (
    <section id="gallery" className="py-20 bg-gray-50" dir="rtl">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            معرض الصور
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            لمحات من رحلاتنا السابقة وتجارب زبائننا المميزة
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {galleryImages.map((image, index) => (
            <div
              key={image.id}
              className={`group relative overflow-hidden rounded-2xl shadow-xl transition-all duration-500 hover:shadow-2xl ${
                index === 0 ? 'md:col-span-2 md:row-span-2' : ''
              }`}
            >
              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 min-h-[300px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-6">
                <p className="text-white text-lg font-semibold transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  {image.alt === 'Trip Photo 1' ? 'رحلاتنا الجماعية' : 'أجمل اللحظات'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
