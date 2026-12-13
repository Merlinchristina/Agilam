import * as React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import * as d3 from 'd3';
import { feature } from 'topojson-client';
import type {
  Topology,
  GeometryCollection,
  GeometryObject,
} from 'topojson-specification';
import type { GeoPermissibleObjects } from 'd3';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  buildBookingWhatsAppMessage,
  buildPublicWhatsAppLink,
  publicApi,
} from '@/lib/api';
import type { ProgramItem } from '@/types';

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

const TIME_WINDOWS = [
  'Morning (6:00 AM – 9:00 AM)',
  'Mid-Morning (9:00 AM – 12:00 PM)',
  'Afternoon (3:00 PM – 5:00 PM)',
  'Evening (5:00 PM – 8:00 PM)',
  'Flexible — Confirm with Academy',
];

export interface ContactLinkItem {
  type: 'phone' | 'whatsapp' | 'email' | 'instagram' | 'address';
  label: string;
  href?: string;
}

interface GlobeWireframeProps {
  width?: number;
  height?: number;
  className?: string;
  strokeColor?: string;
  strokeWidth?: number;
  graticuleColor?: string;
  graticuleOpacity?: number;
  sphereOutlineColor?: string;
  sphereOutlineWidth?: number;
  autoRotate?: boolean;
  autoRotateSpeed?: number;
  rotateToLocation?: string | [number, number];
  rotateCities?: string[];
  rotationSpeed?: number;
  initialRotation?: [number, number];
  enableInteraction?: boolean;
  showGraticule?: boolean;
  countryFillColor?: string;
  countryHoverColor?: string;
  variant?: 'wireframe' | 'wireframesolid' | 'solid';
  scale?: number;
  backgroundColor?: string;
}

interface GeoFeature {
  type: string;
  geometry: GeometryObject;
  properties: Record<string, unknown>;
}

interface WorldAtlasTopology extends Topology {
  objects: {
    countries: GeometryCollection;
  };
}

interface CustomProjection extends d3.GeoProjection {
  alpha(value: number): CustomProjection;
  alpha(): number;
}

const cityCoordinates: Record<string, [number, number]> = {
  ariyalur: [11.1401, 79.0786],
  chennai: [13.0827, 80.2707],
  mumbai: [19.076, 72.8777],
  singapore: [1.3521, 103.8198],
  london: [51.5074, -0.1278],
  tokyo: [35.6762, 139.6503],
};

function orthographicRaw(x: number, y: number): [number, number] {
  const cosy = Math.cos(y);
  return [cosy * Math.sin(x), Math.sin(y)];
}

function equirectangularRaw(lambda: number, phi: number): [number, number] {
  return [lambda, phi];
}

function interpolateProjection(
  raw0: (lambda: number, phi: number) => [number, number],
  raw1: (lambda: number, phi: number) => [number, number],
): CustomProjection {
  let t = 0;

  const createRawProjection = (
    alpha: number,
  ): ((lambda: number, phi: number) => [number, number]) => {
    return (lambda: number, phi: number): [number, number] => {
      const [x0, y0] = raw0(lambda, phi);
      const [x1, y1] = raw1(lambda, phi);
      return [x0 + alpha * (x1 - x0), y0 + alpha * (y1 - y0)];
    };
  };

  const projection = d3.geoProjection(
    createRawProjection(t),
  ) as unknown as CustomProjection;

  const alphaMethod = ((value?: number): CustomProjection | number => {
    if (value !== undefined) {
      t = +value;
      const newProjection = d3.geoProjection(
        createRawProjection(t),
      ) as unknown as CustomProjection;

      if (projection.scale()) newProjection.scale(projection.scale());
      if (projection.translate())
        newProjection.translate(projection.translate());
      if (projection.rotate()) newProjection.rotate(projection.rotate());
      if (projection.precision())
        newProjection.precision(projection.precision());

      newProjection.alpha = alphaMethod as CustomProjection['alpha'];

      return newProjection;
    }
    return t;
  }) as CustomProjection['alpha'];

  projection.alpha = alphaMethod;

  return projection;
}

export function GlobeWireframe({
  width,
  height,
  className = 'aspect-square w-full max-w-150',
  strokeColor = '#00843D',
  strokeWidth = 0.8,
  graticuleColor = '#00843D',
  graticuleOpacity = 0.16,
  sphereOutlineColor = '#075B32',
  sphereOutlineWidth = 1.2,
  autoRotate = true,
  autoRotateSpeed = 0.35,
  rotateToLocation,
  rotateCities = [],
  rotationSpeed = 3000,
  initialRotation = [-79.08, -11.14],
  enableInteraction = true,
  showGraticule = true,
  countryFillColor,
  countryHoverColor,
  variant = 'wireframesolid',
  scale = 1,
  backgroundColor,
}: GlobeWireframeProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress] = useState(0);
  const [worldData, setWorldData] = useState<GeoFeature[]>([]);
  const [rotation, setRotation] = useState<[number, number]>(initialRotation);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState([0, 0]);
  const [isVisible, setIsVisible] = useState(false);
  const rotationInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const rotationAnimFrame = useRef<number | null>(null);
  const rotationStartTime = useRef<number | null>(null);
  const rotationFrom = useRef<[number, number]>([0, 0]);
  const rotationTo = useRef<[number, number]>([0, 0]);
  const animationFrame = useRef<number | null>(null);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const resizeObserver = useRef<ResizeObserver | null>(null);
  const rotationRef = useRef(rotation);

  useEffect(() => {
    rotationRef.current = rotation;
  }, [rotation]);

  const useResponsive = !width && !height;
  const finalWidth = useResponsive ? dimensions.width : width || 800;
  const finalHeight = useResponsive ? dimensions.height : height || 500;

  const defaultStrokeColor = strokeColor || '#00843D';
  const defaultGraticuleColor = graticuleColor || '#00843D';
  const defaultSphereOutlineColor = sphereOutlineColor || '#075B32';
  const defaultCountryFillColor =
    countryFillColor || (variant === 'solid' ? '#00843D' : 'none');
  const defaultBackgroundColor = backgroundColor || 'transparent';

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const updateDimensions = () => {
      if (container && useResponsive) {
        const nextWidth = container.offsetWidth || 300;
        setDimensions({ width: nextWidth, height: nextWidth });
      }
    };

    updateDimensions();

    if (useResponsive) {
      resizeObserver.current = new ResizeObserver(updateDimensions);
      resizeObserver.current.observe(container);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        setIsVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    observer.observe(container);

    return () => {
      if (resizeObserver.current) {
        resizeObserver.current.disconnect();
      }
      observer.unobserve(container);
    };
  }, [useResponsive]);

  useEffect(() => {
    let active = true;
    const loadWorldData = async () => {
      try {
        const response = await fetch(
          'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json',
        );
        const world = (await response.json()) as WorldAtlasTopology;
        const countries = feature(world, world.objects.countries)
          .features as GeoFeature[];
        if (active) setWorldData(countries);
      } catch {
        if (!active) return;
        const fallbackData: GeoFeature[] = [
          {
            type: 'Feature',
            geometry: {
              type: 'Polygon',
              coordinates: [
                [
                  [-180, -90],
                  [180, -90],
                  [180, 90],
                  [-180, 90],
                  [-180, -90],
                ],
              ],
            } as unknown as GeometryObject,
            properties: {},
          },
        ];
        setWorldData(fallbackData);
      }
    };
    void loadWorldData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!autoRotate || !isVisible || isDragging || rotateCities.length > 0) {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
      return;
    }

    const rotate = () => {
      setRotation((prev) => [(prev[0] + autoRotateSpeed) % 360, prev[1]]);
      animationFrame.current = requestAnimationFrame(rotate);
    };

    animationFrame.current = requestAnimationFrame(rotate);

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
    };
  }, [autoRotate, autoRotateSpeed, isVisible, isDragging, rotateCities.length]);

  const animateRotationTo = useCallback(
    (target: [number, number], duration = 1200) => {
      if (rotationAnimFrame.current) {
        cancelAnimationFrame(rotationAnimFrame.current);
      }

      rotationFrom.current = rotationRef.current;
      rotationTo.current = target;
      rotationStartTime.current = performance.now();

      const animate = (time: number) => {
        const elapsed = time - (rotationStartTime.current || 0);
        const t = Math.min(elapsed / duration, 1);

        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        const lon =
          rotationFrom.current[0] +
          (rotationTo.current[0] - rotationFrom.current[0]) * eased;

        const lat =
          rotationFrom.current[1] +
          (rotationTo.current[1] - rotationFrom.current[1]) * eased;

        setRotation([lon, lat]);

        if (t < 1) {
          rotationAnimFrame.current = requestAnimationFrame(animate);
        }
      };

      rotationAnimFrame.current = requestAnimationFrame(animate);
    },
    [],
  );

  useEffect(() => {
    if (rotateCities.length === 0 || !isVisible) return;

    const rotateToNextCity = () => {
      const nextIndex = (currentCityIndex + 1) % rotateCities.length;
      const city = rotateCities[nextIndex].toLowerCase();
      const coordinates = cityCoordinates[city];

      if (coordinates) {
        animateRotationTo(
          [-coordinates[1], -coordinates[0]],
          rotationSpeed * 0.6,
        );
        setCurrentCityIndex(nextIndex);
      }
    };

    const city = rotateCities[currentCityIndex].toLowerCase();
    const coordinates = cityCoordinates[city];

    if (coordinates) {
      animateRotationTo(
        [-coordinates[1], -coordinates[0]],
        rotationSpeed * 0.6,
      );
    }

    rotationInterval.current = setInterval(rotateToNextCity, rotationSpeed);

    return () => {
      if (rotationInterval.current) clearInterval(rotationInterval.current);
    };
  }, [
    rotateCities,
    currentCityIndex,
    rotationSpeed,
    isVisible,
    animateRotationTo,
  ]);

  useEffect(() => {
    if (!rotateToLocation) return;

    let coordinates: [number, number];
    if (typeof rotateToLocation === 'string') {
      const city = rotateToLocation.toLowerCase();
      coordinates = cityCoordinates[city] || [0, 0];
    } else {
      coordinates = rotateToLocation;
    }

    setRotation([-coordinates[1], -coordinates[0]]);
  }, [rotateToLocation]);

  const handleMouseDown = (event: React.MouseEvent) => {
    if (!enableInteraction) return;
    setIsDragging(true);
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setLastMouse([event.clientX - rect.left, event.clientY - rect.top]);
    }
  };

  const handleMouseMove = (event: React.MouseEvent) => {
    if (!isDragging || !enableInteraction) return;
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;

    const currentMouse = [event.clientX - rect.left, event.clientY - rect.top];
    const dx = currentMouse[0] - lastMouse[0];
    const dy = currentMouse[1] - lastMouse[1];

    const t = progress / 100;
    const sensitivity = variant === 'wireframe' ? (t < 0.5 ? 0.5 : 0.25) : 0.5;

    setRotation((prev) => [
      prev[0] + dx * sensitivity,
      Math.max(-90, Math.min(90, prev[1] - dy * sensitivity)),
    ]);

    setLastMouse(currentMouse);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (!svgRef.current || worldData.length === 0 || !isVisible) return;
    if (useResponsive && dimensions.width === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    let finalCountryFill = 'none';
    let finalStrokeWidth = strokeWidth;
    let finalOpacity = 1.0;
    let renderGraticule = showGraticule;
    let finalGraticuleOpacity = graticuleOpacity;
    let finalSphereOutlineWidth = sphereOutlineWidth;

    if (variant === 'wireframe') {
      finalCountryFill = 'none';
      finalStrokeWidth = strokeWidth;
      finalOpacity = 1.0;
      renderGraticule = showGraticule;
      finalGraticuleOpacity = graticuleOpacity;
      finalSphereOutlineWidth = sphereOutlineWidth;
    } else if (variant === 'wireframesolid') {
      finalCountryFill = 'none';
      finalStrokeWidth = strokeWidth;
      finalOpacity = 1.0;
      renderGraticule = showGraticule;
      finalGraticuleOpacity = graticuleOpacity;
      finalSphereOutlineWidth = 1.5;
    } else if (variant === 'solid') {
      finalCountryFill = defaultCountryFillColor;
      finalStrokeWidth = strokeWidth * 0.5;
      finalOpacity = 0.3;
      renderGraticule = false;
      finalGraticuleOpacity = 0;
      finalSphereOutlineWidth = 1.5;
    }

    if (defaultBackgroundColor !== 'transparent') {
      const radius = (Math.min(finalWidth, finalHeight) / 2) * scale * 0.9;
      svg
        .append('circle')
        .attr('cx', finalWidth / 2)
        .attr('cy', finalHeight / 2)
        .attr('r', radius)
        .attr('fill', defaultBackgroundColor);
    }

    let projection: d3.GeoProjection | CustomProjection;
    const path = d3.geoPath();

    if (variant === 'wireframe') {
      const t = progress / 100;
      const alpha = Math.pow(t, 0.5);

      const baseScale = Math.min(finalWidth, finalHeight) / 2;
      const scaleRange = d3
        .scaleLinear()
        .domain([0, 1])
        .range([baseScale * 0.9 * scale, baseScale * 0.54 * scale]);
      const baseRotate = d3.scaleLinear().domain([0, 1]).range([0, 0]);

      projection = interpolateProjection(orthographicRaw, equirectangularRaw)
        .scale(scaleRange(alpha))
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([baseRotate(alpha) + rotation[0], rotation[1]])
        .precision(0.1);

      (projection as CustomProjection).alpha(alpha);
      path.projection(projection);
    } else {
      projection = d3
        .geoOrthographic()
        .scale((Math.min(finalWidth, finalHeight) / 2) * scale * 0.9)
        .translate([finalWidth / 2, finalHeight / 2])
        .rotate([rotation[0], rotation[1]])
        .precision(0.1);

      path.projection(projection);
    }

    if (renderGraticule && finalGraticuleOpacity > 0) {
      try {
        const graticule = d3.geoGraticule();
        const graticulePath = path(graticule());
        if (graticulePath) {
          svg
            .append('path')
            .datum(graticule())
            .attr('d', graticulePath)
            .attr('fill', 'none')
            .attr('stroke', defaultGraticuleColor)
            .attr('stroke-width', 1)
            .attr('opacity', finalGraticuleOpacity);
        }
      } catch {
        // Ignore graticule error
      }
    }

    svg
      .selectAll('.country')
      .data(worldData)
      .enter()
      .append('path')
      .attr('class', 'country')
      .attr('d', (d: GeoFeature) => {
        try {
          const pathString = path(d as unknown as GeoPermissibleObjects);
          if (!pathString) return '';
          if (
            typeof pathString === 'string' &&
            (pathString.includes('NaN') || pathString.includes('Infinity'))
          ) {
            return '';
          }
          return pathString;
        } catch {
          return '';
        }
      })
      .attr('fill', finalCountryFill)
      .attr('stroke', defaultStrokeColor)
      .attr('stroke-width', finalStrokeWidth)
      .attr('opacity', finalOpacity)
      .style('visibility', function (this: SVGPathElement) {
        const pathData = d3.select(this).attr('d');
        return pathData && pathData.length > 0 && !pathData.includes('NaN')
          ? 'visible'
          : 'hidden';
      })
      .on('mouseenter', function (this: SVGPathElement) {
        if (countryHoverColor && variant === 'solid') {
          d3.select(this).attr('fill', countryHoverColor);
        }
      })
      .on('mouseleave', function (this: SVGPathElement) {
        if (variant === 'solid') {
          d3.select(this).attr('fill', finalCountryFill);
        }
      });

    try {
      const sphereOutline = path({ type: 'Sphere' });
      if (sphereOutline) {
        svg
          .append('path')
          .datum({ type: 'Sphere' })
          .attr('d', sphereOutline)
          .attr('fill', 'none')
          .attr('stroke', defaultSphereOutlineColor)
          .attr('stroke-width', finalSphereOutlineWidth)
          .attr('opacity', variant === 'wireframe' ? 0.9 : 0.75);
      }
    } catch {
      // Ignore outline error
    }
  }, [
    worldData,
    progress,
    rotation,
    isVisible,
    finalWidth,
    finalHeight,
    defaultStrokeColor,
    strokeWidth,
    defaultGraticuleColor,
    graticuleOpacity,
    defaultSphereOutlineColor,
    sphereOutlineWidth,
    showGraticule,
    defaultCountryFillColor,
    countryHoverColor,
    variant,
    scale,
    defaultBackgroundColor,
    useResponsive,
    dimensions.width,
  ]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <svg
        ref={svgRef}
        width={finalWidth}
        height={finalHeight}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        className={
          useResponsive
            ? 'h-full w-full opacity-0 transition-opacity duration-1000'
            : ''
        }
        style={{
          cursor: enableInteraction
            ? isDragging
              ? 'grabbing'
              : 'grab'
            : 'default',
          opacity: useResponsive ? (dimensions.width > 0 ? 1 : 0) : 1,
        }}
      />
    </div>
  );
}

const FormDots = React.forwardRef<
  React.ComponentRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(
  (
    { className, orientation = 'horizontal', decorative = true, ...props },
    ref,
  ) => {
    const isHorizontal = orientation === 'horizontal';
    return (
      <SeparatorPrimitive.Root
        ref={ref}
        decorative={decorative}
        orientation={orientation}
        className={cn(
          'flex shrink-0 items-center justify-center overflow-hidden',
          isHorizontal ? 'h-4 w-full' : 'h-full w-4',
          className,
        )}
        {...props}
      >
        <div
          className={cn('relative', isHorizontal ? 'h-4 w-full' : 'h-full w-4')}
        >
          <div
            className="absolute inset-0 bg-repeat text-[#00843D]/40"
            style={{
              backgroundImage:
                'radial-gradient(circle, currentColor 1px, transparent 1px)',
              backgroundSize: isHorizontal ? '8px 100%' : '100% 8px',
              maskImage: isHorizontal
                ? 'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)'
                : 'linear-gradient(to bottom, transparent 0%, black 10%, black 90%, transparent 100%)',
            }}
          />
        </div>
      </SeparatorPrimitive.Root>
    );
  },
);
FormDots.displayName = 'FormDots';

interface ContactWithGlobeProps {
  title?: string;
  subtitle?: string;
  description?: string;
  contactLinks: ContactLinkItem[];
  programs: ProgramItem[];
  defaultProgramId?: string;
  whatsappNumber: string;
  className?: string;
}

function getContactIcon(type: ContactLinkItem['type']) {
  switch (type) {
    case 'phone':
      return Phone;
    case 'whatsapp':
      return MessageCircle;
    case 'email':
      return Mail;
    case 'instagram':
      return Instagram;
    case 'address':
      return MapPin;
  }
}

export default function ContactWithGlobe({
  title = 'Book a Class & Connect',
  subtitle = 'Visit & Book · Ariyalur',
  description = 'Fill in your details below to book a class or send an enquiry directly to Agilam Yoga Centre via WhatsApp.',
  contactLinks,
  programs,
  defaultProgramId = '',
  whatsappNumber,
  className,
}: ContactWithGlobeProps) {
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [programId, setProgramId] = useState(defaultProgramId);
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState(TIME_WINDOWS[0]);
  const [message, setMessage] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const errorRef = useRef<HTMLDivElement | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof publicApi.createBooking>
  > | null>(null);
  const [preparedWhatsappUrl, setPreparedWhatsappUrl] = useState<string | null>(
    null,
  );
  const [popupBlocked, setPopupBlocked] = useState(false);

  useEffect(() => {
    if (defaultProgramId && programs.some((p) => p.id === defaultProgramId)) {
      setProgramId(defaultProgramId);
    } else if (!programId && programs.length > 0) {
      setProgramId(programs[0].id);
    }
  }, [defaultProgramId, programs, programId]);

  const minDate = new Date().toISOString().split('T')[0];

  const showValidationError = (msg: string) => {
    setFormError(msg);
    requestAnimationFrame(() => {
      errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setFormError(null);

    if (fullName.trim().length < 2) {
      showValidationError('Please enter your full name.');
      return;
    }
    if (!/^[0-9+\-\s()]{8,20}$/.test(mobileNumber.trim())) {
      showValidationError('Please enter a valid mobile number.');
      return;
    }
    if (!programId) {
      showValidationError('Please choose a program.');
      return;
    }
    if (!preferredDate) {
      showValidationError('Please select a preferred date.');
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const response = await publicApi.createBooking({
        full_name: fullName.trim(),
        mobile_number: mobileNumber.trim(),
        email: email.trim(),
        program_id: programId,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        message: message.trim(),
        whatsapp_consent: whatsappConsent,
      });

      const selectedProgramName =
        response.booking.program_name ||
        programs.find((p) => p.id === programId)?.name ||
        '';
      const baseWhatsAppMessage = buildBookingWhatsAppMessage({
        name: fullName.trim(),
        phone: mobileNumber.trim(),
        program: selectedProgramName,
        preferredDate,
        preferredTime,
      });
      const fullWhatsAppText = [
        baseWhatsAppMessage,
        email.trim() ? `Email: ${email.trim()}` : '',
        message.trim() ? `Notes: ${message.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      const fallbackClientUrl = buildPublicWhatsAppLink(
        whatsappNumber,
        fullWhatsAppText,
      );
      const whatsappUrl =
        fallbackClientUrl || response.whatsapp.manual_whatsapp_fallback_url;

      let wasBlocked = false;
      if (whatsappUrl) {
        try {
          const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
          if (!opened || opened.closed || typeof opened.closed === 'undefined') {
            wasBlocked = true;
          } else {
            opened.opener = null;
          }
        } catch {
          wasBlocked = true;
        }
      } else {
        wasBlocked = true;
      }

      setPreparedWhatsappUrl(whatsappUrl);
      setPopupBlocked(wasBlocked);
      setResult(response);
    } catch (err) {
      showValidationError(
        err instanceof Error ? err.message : 'Unable to submit booking request.',
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      className={cn(
        'relative w-full overflow-hidden bg-[#FFF8E5] py-12 sm:py-16',
        className,
      )}
    >
      <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, ease: smoothEase }}
            className="inline-flex items-center rounded-full bg-[#FFD34E]/50 px-4 py-1.5"
          >
            <span className="text-sm font-semibold uppercase tracking-[0.18em] text-[#075B32]">
              {subtitle}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, delay: 0.1, ease: smoothEase }}
            className="heading-hero text-[#075B32]"
          >
            {title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.75, delay: 0.2, ease: smoothEase }}
            className="max-w-3xl text-fluid-body text-[#1E3A2A]/90"
          >
            {description}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Contact Links & Animated Globe */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15, ease: smoothEase }}
            className="flex flex-col gap-6 lg:col-span-5"
          >
            <div className="space-y-1.5">
              <h2 className="heading-section text-[#075B32]">Get in touch</h2>
              <p className="text-fluid-body leading-relaxed text-[#1E3A2A]/85">
                Reach out via phone, WhatsApp, email, or visit Agilam Yoga Centre in Ariyalur.
              </p>
            </div>

            <div className="flex flex-col gap-3.5">
              {contactLinks.map((item, i) => {
                const Icon = getContactIcon(item.type);
                const isExternal =
                  item.href &&
                  (item.href.startsWith('http://') || item.href.startsWith('https://'));

                const content = (
                  <>
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#00843D] text-[#FFD34E] shadow-sm transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-base leading-snug text-[#1E3A2A] transition-colors group-hover:text-[#00843D]">
                      {item.label}
                    </span>
                  </>
                );

                return (
                  <motion.div
                    key={`${item.type}-${i}`}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.45,
                      delay: 0.2 + i * 0.07,
                      ease: smoothEase,
                    }}
                  >
                    {item.href ? (
                      <a
                        href={item.href}
                        {...(isExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
                        className="group flex w-fit items-center gap-3.5 rounded-xl py-1 transition-colors"
                      >
                        {content}
                      </a>
                    ) : (
                      <div className="group flex items-start gap-3.5 py-1">
                        {content}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <div className="relative mx-auto h-56 w-full max-w-[290px] overflow-hidden sm:h-72 sm:max-w-[380px] lg:mx-0 lg:max-w-none">
              <GlobeWireframe
                className="absolute left-0 top-0 aspect-square w-full max-w-full"
                variant="wireframesolid"
                autoRotate
                autoRotateSpeed={0.35}
                strokeColor="#00843D"
                graticuleColor="#00843D"
                sphereOutlineColor="#075B32"
                strokeWidth={0.75}
                graticuleOpacity={0.14}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#FFF8E5] to-transparent" />
            </div>
          </motion.div>

          {/* Right Column: Complete Booking & Enquiry Form via WhatsApp */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.25, ease: smoothEase }}
            className="rounded-3xl bg-[#FFFFFF] p-6 shadow-md sm:p-10 lg:col-span-7"
          >
            {result ? (
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#00843D] text-[#FFD34E]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD34E]/65 px-3.5 py-1 text-sm font-semibold text-[#075B32]">
                      <Clock className="h-4 w-4 text-[#00843D]" />
                      <span>Status: {result.booking.status} (Awaiting Confirmation)</span>
                    </span>
                    <h2 className="font-serif-display mt-3 text-3xl font-semibold text-[#075B32] sm:text-4xl">
                      Booking Details Ready
                    </h2>
                    <p className="mt-2 text-base leading-relaxed text-[#1E3A2A]/90">
                      {result.acknowledgement_note}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-2xl bg-[#FFF8E5] p-6 text-base sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#00843D]">
                      Booking Reference
                    </p>
                    <p className="mt-0.5 font-mono text-lg font-bold text-[#075B32]">
                      {result.booking.booking_ref}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#00843D]">
                      Program
                    </p>
                    <p className="mt-0.5 font-semibold text-[#1E3A2A]">
                      {result.booking.program_name}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#00843D]">
                      Preferred Date
                    </p>
                    <p className="mt-0.5 text-[#1E3A2A]">
                      {result.booking.preferred_date}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#00843D]">
                      Preferred Time
                    </p>
                    <p className="mt-0.5 text-[#1E3A2A]">
                      {result.booking.preferred_time}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FFF8E5] p-6 text-base">
                  <div className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#00843D]" />
                    <div className="min-w-0 flex-1 space-y-2.5">
                      {popupBlocked ? (
                        <>
                          <h3 className="font-semibold text-[#075B32]">
                            Send Your Booking on WhatsApp
                          </h3>
                          <p className="text-sm leading-relaxed text-[#1E3A2A]/90">
                            Click below to open WhatsApp with your pre-filled booking details
                            addressed to Agilam Yoga Centre ({whatsappNumber}) and press Send.
                          </p>
                          {preparedWhatsappUrl && (
                            <a
                              href={preparedWhatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#25D366] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#20BD5A]"
                            >
                              <ExternalLink className="h-4 w-4" />
                              <span>Open WhatsApp Booking Message</span>
                            </a>
                          )}
                        </>
                      ) : (
                        <>
                          <h3 className="font-semibold text-[#075B32]">
                            WhatsApp Opened with Your Booking Details
                          </h3>
                          <p className="text-sm leading-relaxed text-[#1E3A2A]/90">
                            WhatsApp has opened with Agilam Yoga Centre&apos;s number and your
                            pre-filled booking details. Simply press <strong>Send</strong> to
                            confirm.
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setResult(null);
                      setPreparedWhatsappUrl(null);
                      setPopupBlocked(false);
                    }}
                    className="min-h-12 rounded-full px-7 py-3 text-base font-semibold"
                  >
                    Book Another Session
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <div>
                  <h2 className="heading-card text-[#075B32]">
                    Book a Class or Send an Enquiry
                  </h2>
                  <p className="mt-1 text-base text-[#1E3A2A]/80">
                    All your booking details are formatted and sent directly to our WhatsApp (
                    {whatsappNumber}).
                  </p>
                </div>

                <FormDots />

                {formError && (
                  <div
                    ref={errorRef}
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl bg-red-50 p-4 text-base text-red-900"
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label
                      htmlFor="contact-booking-name"
                      className="text-sm font-semibold uppercase tracking-wider text-[#075B32]"
                    >
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-booking-name"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter student or parent full name"
                      className="min-h-12 w-full rounded-xl bg-[#FFF8E5] px-4 py-3 text-base text-[#1E3A2A] placeholder:text-[#1E3A2A]/45 outline-none transition-all focus:ring-2 focus:ring-[#00843D]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-booking-mobile"
                      className="text-sm font-semibold uppercase tracking-wider text-[#075B32]"
                    >
                      Mobile Number (WhatsApp) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-booking-mobile"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="min-h-12 w-full rounded-xl bg-[#FFF8E5] px-4 py-3 text-base text-[#1E3A2A] placeholder:text-[#1E3A2A]/45 outline-none transition-all focus:ring-2 focus:ring-[#00843D]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-booking-email"
                      className="text-sm font-semibold uppercase tracking-wider text-[#075B32]"
                    >
                      Email Address{' '}
                      <span className="text-xs font-normal lowercase text-[#00843D]">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="contact-booking-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-12 w-full rounded-xl bg-[#FFF8E5] px-4 py-3 text-base text-[#1E3A2A] placeholder:text-[#1E3A2A]/45 outline-none transition-all focus:ring-2 focus:ring-[#00843D]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label
                      htmlFor="contact-booking-program"
                      className="text-sm font-semibold uppercase tracking-wider text-[#075B32]"
                    >
                      Program Selection <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="contact-booking-program"
                      required
                      value={programId}
                      onChange={(e) => setProgramId(e.target.value)}
                      className="min-h-12 w-full rounded-xl bg-[#FFF8E5] px-4 py-3 text-base text-[#1E3A2A] outline-none transition-all focus:ring-2 focus:ring-[#00843D]"
                    >
                      <option value="">Select a program</option>
                      {programs.map((prog) => (
                        <option key={prog.id} value={prog.id}>
                          {prog.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-booking-date"
                      className="text-sm font-semibold uppercase tracking-wider text-[#075B32]"
                    >
                      Preferred Date <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="contact-booking-date"
                      type="date"
                      required
                      min={minDate}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="min-h-12 w-full appearance-none rounded-xl bg-[#FFF8E5] px-4 py-3 text-base text-[#1E3A2A] outline-none transition-all focus:ring-2 focus:ring-[#00843D]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="contact-booking-time"
                      className="text-sm font-semibold uppercase tracking-wider text-[#075B32]"
                    >
                      Preferred Time <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="contact-booking-time"
                      required
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="min-h-12 w-full rounded-xl bg-[#FFF8E5] px-4 py-3 text-base text-[#1E3A2A] outline-none transition-all focus:ring-2 focus:ring-[#00843D]"
                    >
                      {TIME_WINDOWS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label
                      htmlFor="contact-booking-message"
                      className="text-sm font-semibold uppercase tracking-wider text-[#075B32]"
                    >
                      Additional Message{' '}
                      <span className="text-xs font-normal lowercase text-[#00843D]">
                        (optional)
                      </span>
                    </label>
                    <textarea
                      id="contact-booking-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share learner age group, prior experience, or questions..."
                      className="w-full resize-none rounded-xl bg-[#FFF8E5] px-4 py-3 text-base text-[#1E3A2A] placeholder:text-[#1E3A2A]/45 outline-none transition-all focus:ring-2 focus:ring-[#00843D]"
                    />
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#FFF8E5] p-4">
                  <input
                    type="checkbox"
                    checked={whatsappConsent}
                    onChange={(e) => setWhatsappConsent(e.target.checked)}
                    className="mt-0.5 h-5 w-5 shrink-0 rounded border-[#00843D] text-[#00843D] focus:ring-[#00843D]"
                  />
                  <span className="text-sm leading-relaxed text-[#1E3A2A]/90">
                    I consent to receive booking acknowledgements and session updates from
                    Agilam Yoga Centre via WhatsApp.
                  </span>
                </label>

                <div className="flex justify-end pt-1">
                  <Button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    className="group h-12 w-full rounded-full px-8 text-base font-semibold shadow-sm sm:w-auto"
                  >
                    {submitting ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <CalendarCheck className="mr-2 h-4 w-4" />
                    )}
                    <span>{submitting ? 'Preparing Booking...' : 'Book via WhatsApp'}</span>
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
