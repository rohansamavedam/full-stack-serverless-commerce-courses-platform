import Footer from '@/components/footer';
import KailashLayout from '@/components/kailashlayout';

export default function Events() {
  return (
    <KailashLayout isOpacityEnabled={true}>
      <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 85.02px)' }}>
        <div className="flex-grow px-20 py-10">
          <div className="flex items-center justify-center h-64">
            <p className="text-lg text-gray-500">No events yet.</p>
          </div>
        </div>
        <Footer />
      </div>
    </KailashLayout>
  );
}
