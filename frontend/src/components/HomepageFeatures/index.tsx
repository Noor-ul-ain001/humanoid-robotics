// import type {ReactNode} from 'react';
// import clsx from 'clsx';
// import Heading from '@theme/Heading';
// import Translate from '@docusaurus/Translate';
// import styles from './styles.module.css';

// type FeatureItem = {
//   title: string;
//   Svg: React.ComponentType<React.ComponentProps<'svg'>>;
//   description: string;
// };

// const FeatureList: FeatureItem[] = [
//   {
//     title: 'home.ros_mastery_title',
//     Svg: require('@site/static/img/undraw_docusaurus_mountain.svg').default,
//     description: 'home.ros_mastery_desc',
//   },
//   {
//     title: 'home.simulation_title',
//     Svg: require('@site/static/img/undraw_docusaurus_tree.svg').default,
//     description: 'home.simulation_desc',
//   },
//   {
//     title: 'home.vla_title',
//     Svg: require('@site/static/img/undraw_docusaurus_react.svg').default,
//     description: 'home.vla_desc',
//   },
// ];

// function Feature({title, Svg, description}: FeatureItem) {
//   return (
//     <div className={clsx('col col--4')}>
//       <div className="text--center">
//         <Svg className={styles.featureSvg} role="img" />
//       </div>
//       <div className="text--center padding-horiz--md">
//         <Heading as="h3">
//           <Translate id={title as string} description="Feature title">
//             {title}
//           </Translate>
//         </Heading>
//         <p>
//           <Translate id={description as string} description="Feature description">
//             {description}
//           </Translate>
//         </p>
//       </div>
//     </div>
//   );
// }

// export default function HomepageFeatures(): ReactNode {
//   return (
//     <section className={styles.features}>
//       <div className="container">
//         <div className="row">
//           {FeatureList.map((props, idx) => (
//             <Feature key={idx} {...props} />
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// }
